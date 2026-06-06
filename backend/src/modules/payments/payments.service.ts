import {
  Injectable, BadRequestException, Logger, NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';
import axios from 'axios';
import { PrismaService } from '../../database/prisma.service';
import { EventEmitter2 } from '@nestjs/event-emitter';

@Injectable()
export class PaymentsService {
  private readonly logger = new Logger(PaymentsService.name);
  private readonly stripe: Stripe;
  private readonly paystackKey: string;
  private readonly paystackBase = 'https://api.paystack.co';

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    private readonly eventEmitter: EventEmitter2,
  ) {
    this.stripe = new Stripe(config.get('STRIPE_SECRET_KEY')!, {
      apiVersion: '2024-06-20',
    });
    this.paystackKey = config.get('PAYSTACK_SECRET_KEY')!;
  }

  // ─── Stripe: Create Checkout Session ─────────────────────────────────────────

  async createStripeCheckout(
    userId: string,
    planId: string,
    interval: 'monthly' | 'yearly',
  ): Promise<{ url: string }> {
    const plan = await this.prisma.plan.findUnique({ where: { id: planId } });
    if (!plan) throw new NotFoundException('Plan not found.');

    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found.');

    const priceId = interval === 'yearly' ? plan.stripePriceIdYearly : plan.stripePriceIdMonthly;
    if (!priceId) throw new BadRequestException('Stripe price not configured for this plan.');

    const session = await this.stripe.checkout.sessions.create({
      mode: 'subscription',
      payment_method_types: ['card'],
      customer_email: user.email,
      line_items: [{ price: priceId, quantity: 1 }],
      subscription_data: {
        trial_period_days: 7,
        metadata: { userId, planId },
      },
      metadata: { userId, planId, interval },
      success_url: `${this.config.get('FRONTEND_URL')}/subscribe/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${this.config.get('FRONTEND_URL')}/pricing`,
      allow_promotion_codes: true,
    });

    return { url: session.url! };
  }

  // ─── Stripe: Handle Webhook ───────────────────────────────────────────────────

  async handleStripeWebhook(payload: Buffer, signature: string): Promise<void> {
    let event: Stripe.Event;

    try {
      event = this.stripe.webhooks.constructEvent(
        payload,
        signature,
        this.config.get('STRIPE_WEBHOOK_SECRET')!,
      );
    } catch (err) {
      throw new BadRequestException(`Stripe webhook error: ${(err as Error).message}`);
    }

    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        if (session.mode === 'subscription') {
          await this.activateStripeSubscription(session);
        }
        break;
      }

      case 'invoice.payment_succeeded': {
        const invoice = event.data.object as Stripe.Invoice;
        await this.recordPayment(invoice, 'SUCCEEDED');
        break;
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object as Stripe.Invoice;
        await this.handlePaymentFailure(invoice);
        break;
      }

      case 'customer.subscription.updated': {
        const sub = event.data.object as Stripe.Subscription;
        await this.syncStripeSubscription(sub);
        break;
      }

      case 'customer.subscription.deleted': {
        const sub = event.data.object as Stripe.Subscription;
        await this.cancelSubscription(sub.metadata.userId);
        break;
      }
    }
  }

  private async activateStripeSubscription(session: Stripe.Checkout.Session): Promise<void> {
    const { userId, planId } = session.metadata!;
    const stripeSubId = session.subscription as string;
    const stripeSub = await this.stripe.subscriptions.retrieve(stripeSubId);

    await this.prisma.subscription.upsert({
      where: { userId },
      create: {
        userId,
        planId,
        status: 'ACTIVE',
        paymentProvider: 'STRIPE',
        providerSubId: stripeSubId,
        currentPeriodStart: new Date(stripeSub.current_period_start * 1000),
        currentPeriodEnd: new Date(stripeSub.current_period_end * 1000),
        trialEnd: stripeSub.trial_end ? new Date(stripeSub.trial_end * 1000) : null,
      },
      update: {
        planId,
        status: 'ACTIVE',
        providerSubId: stripeSubId,
        currentPeriodStart: new Date(stripeSub.current_period_start * 1000),
        currentPeriodEnd: new Date(stripeSub.current_period_end * 1000),
      },
    });

    this.eventEmitter.emit('subscription.activated', { userId, planId });
    this.logger.log(`Subscription activated for user ${userId}`);
  }

  private async syncStripeSubscription(sub: Stripe.Subscription): Promise<void> {
    const userId = sub.metadata.userId;
    if (!userId) return;

    await this.prisma.subscription.updateMany({
      where: { userId },
      data: {
        status: this.mapStripeStatus(sub.status),
        currentPeriodStart: new Date(sub.current_period_start * 1000),
        currentPeriodEnd: new Date(sub.current_period_end * 1000),
        cancelAtPeriodEnd: sub.cancel_at_period_end,
      },
    });
  }

  private async cancelSubscription(userId: string): Promise<void> {
    await this.prisma.subscription.updateMany({
      where: { userId },
      data: { status: 'CANCELED' },
    });
    this.eventEmitter.emit('subscription.canceled', { userId });
  }

  private async recordPayment(invoice: Stripe.Invoice, status: 'SUCCEEDED' | 'FAILED'): Promise<void> {
    const userId = (invoice.subscription_details?.metadata?.userId ?? invoice.metadata?.userId) as string;
    if (!userId) return;

    await this.prisma.payment.create({
      data: {
        userId,
        amount: invoice.amount_paid ?? invoice.amount_due,
        currency: invoice.currency.toUpperCase(),
        status,
        provider: 'STRIPE',
        providerPaymentId: invoice.id,
        description: 'ChristianMovies Subscription',
      },
    });
  }

  private async handlePaymentFailure(invoice: Stripe.Invoice): Promise<void> {
    await this.recordPayment(invoice, 'FAILED');
    const userId = invoice.metadata?.userId as string;
    if (userId) {
      this.eventEmitter.emit('payment.failed', { userId });
    }
  }

  private mapStripeStatus(status: Stripe.Subscription.Status): string {
    const map: Record<string, string> = {
      active: 'ACTIVE', trialing: 'TRIALING', past_due: 'PAST_DUE',
      canceled: 'CANCELED', unpaid: 'UNPAID', incomplete: 'INCOMPLETE',
    };
    return map[status] ?? 'INCOMPLETE';
  }

  // ─── Paystack: Initialize Transaction ────────────────────────────────────────

  async initializePaystack(
    userId: string,
    planId: string,
    interval: 'monthly' | 'yearly',
    email: string,
  ): Promise<{ authorizationUrl: string; reference: string }> {
    const plan = await this.prisma.plan.findUnique({ where: { id: planId } });
    if (!plan) throw new NotFoundException('Plan not found.');

    const planCode = interval === 'yearly' ? plan.paystackPlanCodeYearly : plan.paystackPlanCodeMonthly;
    const amount = interval === 'yearly' ? plan.priceYearly : plan.priceMonthly;
    const reference = `CM-${Date.now()}-${Math.random().toString(36).substr(2, 8).toUpperCase()}`;

    const { data } = await axios.post(
      `${this.paystackBase}/transaction/initialize`,
      {
        email,
        amount,
        plan: planCode,
        reference,
        callback_url: `${this.config.get('FRONTEND_URL')}/subscribe/paystack/callback`,
        metadata: { userId, planId, interval },
      },
      { headers: { Authorization: `Bearer ${this.paystackKey}` } },
    );

    return {
      authorizationUrl: data.data.authorization_url,
      reference,
    };
  }

  // ─── Paystack: Verify Transaction ─────────────────────────────────────────────

  async verifyPaystack(reference: string): Promise<void> {
    const { data } = await axios.get(
      `${this.paystackBase}/transaction/verify/${reference}`,
      { headers: { Authorization: `Bearer ${this.paystackKey}` } },
    );

    if (data.data.status !== 'success') {
      throw new BadRequestException('Payment verification failed.');
    }

    const { userId, planId, interval } = data.data.metadata;
    const periodEnd = new Date();
    periodEnd.setMonth(periodEnd.getMonth() + (interval === 'yearly' ? 12 : 1));

    await this.prisma.subscription.upsert({
      where: { userId },
      create: {
        userId,
        planId,
        status: 'ACTIVE',
        paymentProvider: 'PAYSTACK',
        providerSubId: data.data.subscription_code,
        currentPeriodStart: new Date(),
        currentPeriodEnd: periodEnd,
      },
      update: {
        status: 'ACTIVE',
        planId,
        currentPeriodEnd: periodEnd,
      },
    });

    await this.prisma.payment.create({
      data: {
        userId,
        amount: data.data.amount,
        currency: data.data.currency,
        status: 'SUCCEEDED',
        provider: 'PAYSTACK',
        providerPaymentId: reference,
        description: 'ChristianMovies Subscription',
      },
    });

    this.eventEmitter.emit('subscription.activated', { userId, planId });
  }

  // ─── Cancel Subscription ──────────────────────────────────────────────────────

  async cancelUserSubscription(userId: string): Promise<void> {
    const sub = await this.prisma.subscription.findUnique({
      where: { userId },
    });
    if (!sub) throw new NotFoundException('No active subscription found.');

    if (sub.paymentProvider === 'STRIPE' && sub.providerSubId) {
      await this.stripe.subscriptions.update(sub.providerSubId, {
        cancel_at_period_end: true,
      });
    }

    await this.prisma.subscription.update({
      where: { userId },
      data: { cancelAtPeriodEnd: true },
    });
  }
}
