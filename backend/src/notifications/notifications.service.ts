import { Injectable, NotFoundException } from '@nestjs/common';
import { NotificationTargetType, NotificationType, TaskStatus } from '@prisma/client';

import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class NotificationsService {
  constructor(private readonly prisma: PrismaService) {}

  async createTaskAssignedNotification(params: {
    farmId: string;
    taskId: string;
    taskTitle: string;
    assignedToId: string;
    dueDate?: Date | null;
  }) {
    const dueDateText = params.dueDate
      ? ` Termen: ${params.dueDate.toLocaleDateString('ro-RO')}.`
      : '';

    return this.createTaskNotification({
      userId: params.assignedToId,
      farmId: params.farmId,
      taskId: params.taskId,
      type: NotificationType.TASK_ASSIGNED,
      title: 'Sarcină nouă atribuită',
      message: `Ai primit sarcina „${params.taskTitle}”.${dueDateText}`,
    });
  }

  async createTaskUpdatedNotification(params: {
    farmId: string;
    taskId: string;
    taskTitle: string;
    assignedToId: string;
  }) {
    return this.createTaskNotification({
      userId: params.assignedToId,
      farmId: params.farmId,
      taskId: params.taskId,
      type: NotificationType.TASK_UPDATED,
      title: 'Sarcină actualizată',
      message: `Sarcina „${params.taskTitle}” a fost actualizată de proprietar.`,
    });
  }

  async createTaskReassignedNotification(params: {
    farmId: string;
    taskId: string;
    taskTitle: string;
    previousAssignedToId: string;
  }) {
    return this.createTaskNotification({
      userId: params.previousAssignedToId,
      farmId: params.farmId,
      taskId: params.taskId,
      type: NotificationType.TASK_UPDATED,
      title: 'Sarcină reasignată',
      message: `Sarcina „${params.taskTitle}” a fost reasignată către alt angajat.`,
    });
  }

  async createTaskCancelledNotification(params: {
    farmId: string;
    taskId: string;
    taskTitle: string;
    assignedToId: string;
  }) {
    return this.createTaskNotification({
      userId: params.assignedToId,
      farmId: params.farmId,
      taskId: params.taskId,
      type: NotificationType.TASK_UPDATED,
      title: 'Sarcina anulata',
      message: `Sarcina "${params.taskTitle}" a fost anulata de proprietar.`,
    });
  }

  async createTaskStatusNotificationForOwner(params: {
    farmId: string;
    taskId: string;
    taskTitle: string;
    employeeName: string;
    status: TaskStatus;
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

    const statusText =
      params.status === TaskStatus.COMPLETED
        ? 'a marcat sarcina ca finalizata'
        : 'a actualizat statusul sarcinii';

    return this.createTaskNotification({
      userId: farm.ownerId,
      farmId: params.farmId,
      taskId: params.taskId,
      type: NotificationType.TASK_UPDATED,
      title: 'Status sarcină actualizat',
      message: `${params.employeeName} ${statusText}: „${params.taskTitle}”.`,
    });
  }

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
        task: {
          select: {
            id: true,
            title: true,
            status: true,
            dueDate: true,
            assignedToId: true,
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
        task: {
          select: {
            id: true,
            title: true,
            status: true,
            dueDate: true,
            assignedToId: true,
          },
        },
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

  private createTaskNotification(params: {
    userId: string;
    farmId: string;
    taskId: string;
    type: NotificationType;
    title: string;
    message: string;
  }) {
    return this.prisma.notification.create({
      data: {
        userId: params.userId,
        farmId: params.farmId,
        type: params.type,
        title: params.title,
        message: params.message,
        targetType: NotificationTargetType.TASK,
        taskId: params.taskId,
      },
    });
  }
}
