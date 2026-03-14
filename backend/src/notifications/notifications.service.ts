import { Injectable, NotFoundException } from '@nestjs/common';
import {
  NotificationTargetType,
  NotificationType,
} from '@prisma/client';

import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class NotificationsService {
  constructor(private readonly prisma: PrismaService) {}

  async createLowStockNotification(params: {
    farmId: string;
    resourceId: string;
    resourceName: string;
    currentStock: number;
    minimumStock: number;
  }) {
    const farm = await this.prisma.farm.findUnique({
      where: { id: params.farmId },
      select: {
        ownerId: true,
      },
    });

    if (!farm?.ownerId) {
      return null;
    }

    return this.prisma.notification.create({
      data: {
        userId: farm.ownerId,
        farmId: params.farmId,
        type: NotificationType.LOW_STOCK,
        title: 'Stoc scăzut',
        message: `Resursa ${params.resourceName} a ajuns la ${params.currentStock} și este sub sau egală cu pragul minim de ${params.minimumStock}.`,
        targetType: NotificationTargetType.RESOURCE,
        resourceId: params.resourceId,
      },
    });
  }

  async findAllForUser(userId: string, query?: { unreadOnly?: string }) {
    return this.prisma.notification.findMany({
      where: {
        userId,
        ...(query?.unreadOnly === 'true' ? { isRead: false } : {}),
      },
      include: {
        resource: {
          select: {
            id: true,
            name: true,
            category: true,
            unit: true,
            currentStock: true,
            minimumStock: true,
          },
        },
        crop: {
          select: {
            id: true,
            name: true,
            variety: true,
            unit: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOneForUser(userId: string, notificationId: string) {
    const notification = await this.prisma.notification.findFirst({
      where: {
        id: notificationId,
        userId,
      },
      include: {
        resource: true,
        crop: true,
      },
    });

    if (!notification) {
      throw new NotFoundException('Notificarea nu a fost găsită.');
    }

    return notification;
  }

  async markAsRead(userId: string, notificationId: string) {
    await this.ensureNotificationBelongsToUser(notificationId, userId);

    return this.prisma.notification.update({
      where: { id: notificationId },
      data: {
        isRead: true,
        readAt: new Date(),
      },
    });
  }

  async markAllAsRead(userId: string) {
    return this.prisma.notification.updateMany({
      where: {
        userId,
        isRead: false,
      },
      data: {
        isRead: true,
        readAt: new Date(),
      },
    });
  }

  private async ensureNotificationBelongsToUser(
    notificationId: string,
    userId: string,
  ) {
    const notification = await this.prisma.notification.findFirst({
      where: {
        id: notificationId,
        userId,
      },
      select: {
        id: true,
      },
    });

    if (!notification) {
      throw new NotFoundException('Notificarea nu a fost găsită.');
    }
  }
}
