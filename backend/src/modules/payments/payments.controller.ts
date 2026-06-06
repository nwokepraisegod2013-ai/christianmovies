import { Controller, Post, Body, Param, UseGuards, RawBodyRequest, Req, HttpCode, HttpStatus, Get } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Public } from '../../common/decorators/public.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { PaymentsService } from './payments.service';
import type { User } from '@prisma/client';
import type { Request } from 'express';

@ApiTags('payments')
@Controller('payments')
@UseGuards(JwtAuthGuard)
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post('stripe/checkout')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create Stripe checkout session' })
  stripeCheckout(
    @Body() body: { planId: string; interval: 'monthly' | 'yearly' },
    @CurrentUser() user: User,
  ) {
    return this.paymentsService.createStripeCheckout(user.id, body.planId, body.interval);
  }

  @Post('stripe/webhook')
  @Public()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Stripe webhook handler' })
  stripeWebhook(@Req() req: RawBodyRequest<Request>) {
    const sig = req.headers['stripe-signature'] as string;
    return this.paymentsService.handleStripeWebhook(req.rawBody!, sig);
  }

  @Post('paystack/initialize')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Initialize Paystack payment' })
  paystackInit(
    @Body() body: { planId: string; interval: 'monthly' | 'yearly' },
    @CurrentUser() user: User,
  ) {
    return this.paymentsService.initializePaystack(user.id, body.planId, body.interval, user.email);
  }

  @Get('paystack/verify/:reference')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Verify Paystack payment' })
  paystackVerify(@Param('reference') reference: string) {
    return this.paymentsService.verifyPaystack(reference);
  }

  @Post('cancel')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Cancel subscription' })
  cancel(@CurrentUser() user: User) {
    return this.paymentsService.cancelUserSubscription(user.id);
  }
}
