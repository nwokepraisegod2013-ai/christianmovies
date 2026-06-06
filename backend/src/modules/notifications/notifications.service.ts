import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { OnEvent } from '@nestjs/event-emitter';
import * as admin from 'firebase-admin';
import { PrismaService } from '../../database/prisma.service';

interface SendNotificationDto {
  userId: string;
  type: string;
  title: string;
  message: string;
  imageUrl?: string;
  actionUrl?: string;
}

@Injectable()
export class NotificationsService implements OnModuleInit {
  private readonly logger = new Logger(NotificationsService.name);
  private firebaseApp: admin.app.App | null = null;

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  onModuleInit() {
    const serviceAccount = this.config.get<string>('FIREBASE_SERVICE_ACCOUNT');
    if (serviceAccount) {
      try {
        this.firebaseApp = admin.initializeApp({
          credential: admin.credential.cert(JSON.parse(serviceAccount)),
        });
        this.logger.log('Firebase initialized');
      } catch (err) {
        this.logger.error('Firebase init failed', err);
      }
    }
  }

  // ─── Send In-App Notification ─────────────────────────────────────────────────

  async send(dto: SendNotificationDto): Promise<void> {
    await this.prisma.notification.create({
      data: {
        userId: dto.userId,
        type: dto.type as Parameters<typeof this.prisma.notification.create>[0]['data']['type'],
        title: dto.title,
        message: dto.message,
        imageUrl: dto.imageUrl,
        actionUrl: dto.actionUrl,
      },
    });

    // Send push notification
    await this.sendPush(dto.userId, dto.title, dto.message, dto.actionUrl);
  }

  // ─── Broadcast to All Users ────────────────────────────────────────────────────

  async broadcast(
    type: string,
    title: string,
    message: string,
    imageUrl?: string,
    actionUrl?: string,
  ): Promise<void> {
    const users = await this.prisma.user.findMany({
      where: { notificationsEnabled: true, isActive: true },
      select: { id: true },
    });

    // Batch create in chunks of 100
    const chunkSize = 100;
    for (let i = 0; i < users.length; i += chunkSize) {
      const chunk = users.slice(i, i + chunkSize);
      await this.prisma.notification.createMany({
        data: chunk.map((u) => ({
          userId: u.id,
          type: type as Parameters<typeof this.prisma.notification.create>[0]['data']['type'],
          title,
          message,
          imageUrl,
          actionUrl,
        })),
      });
    }

    // Send FCM topic message
    if (this.firebaseApp) {
      try {
        await admin.messaging(this.firebaseApp).send({
          topic: 'all_users',
          notification: { title, body: message, imageUrl },
          data: { actionUrl: actionUrl ?? '', type },
          android: { priority: 'high' },
          apns: { payload: { aps: { sound: 'default', badge: 1 } } },
        });
      } catch (err) {
        this.logger.error('FCM broadcast failed', err);
      }
    }
  }

  // ─── Firebase Push ─────────────────────────────────────────────────────────────

  private async sendPush(
    userId: string,
    title: string,
    body: string,
    actionUrl?: string,
  ): Promise<void> {
    if (!this.firebaseApp) return;

    const devices = await this.prisma.device.findMany({
      where: { userId, isActive: true },
    });

    const tokens = devices
      .map((d) => d.deviceId)
      .filter(Boolean)
      .slice(0, 5);

    if (!tokens.length) return;

    try {
      await admin.messaging(this.firebaseApp).sendEachForMulticast({
        tokens,
        notification: { title, body },
        data: { actionUrl: actionUrl ?? '', userId },
        android: { priority: 'high', notification: { sound: 'default' } },
        apns: { payload: { aps: { sound: 'default', badge: 1 } } },
      });
    } catch (err) {
      this.logger.error(`Push notification failed for user ${userId}`, err);
    }
  }

  // ─── Get User Notifications ───────────────────────────────────────────────────

  async getUserNotifications(userId: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const [notifications, total, unread] = await Promise.all([
      this.prisma.notification.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.notification.count({ where: { userId } }),
      this.prisma.notification.count({ where: { userId, isRead: false } }),
    ]);

    return { data: notifications, total, unread, page, limit };
  }

  async markRead(id: string, userId: string): Promise<void> {
    await this.prisma.notification.updateMany({
      where: { id, userId },
      data: { isRead: true },
    });
  }

  async markAllRead(userId: string): Promise<void> {
    await this.prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true },
    });
  }

  // ─── Event Listeners ──────────────────────────────────────────────────────────

  @OnEvent('subscription.activated')
  async onSubscriptionActivated({ userId }: { userId: string }) {
    await this.send({
      userId,
      type: 'SUBSCRIPTION_RENEWED',
      title: '🎬 Welcome to ChristianMovies Premium!',
      message: 'Your subscription is now active. Enjoy unlimited faith content!',
      actionUrl: '/browse',
    });
  }

  @OnEvent('payment.failed')
  async onPaymentFailed({ userId }: { userId: string }) {
    await this.send({
      userId,
      type: 'PAYMENT_FAILED',
      title: '⚠️ Payment Failed',
      message: 'We could not process your payment. Please update your payment details.',
      actionUrl: '/profile/billing',
    });
  }

  @OnEvent('content.published')
  async onContentPublished({ title, movieId }: { title: string; movieId: string }) {
    await this.broadcast(
      'NEW_CONTENT',
      '🎬 New Release!',
      `"${title}" is now available to stream.`,
      undefined,
      `/movies/${movieId}`,
    );
  }
}
