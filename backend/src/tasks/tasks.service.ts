import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, Role, TaskStatus } from '@prisma/client';

import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';

import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { UpdateTaskStatusDto } from './dto/update-task-status.dto';
import { CancelTaskDto } from './dto/cancel-task.dto';
import { QueryTasksDto } from './dto/query-tasks.dto';

@Injectable()
export class TasksService {
  private readonly taskInclude: Prisma.TaskInclude = {
    assignedTo: {
      select: {
        id: true,
        firstName: true,
        lastName: true,
        role: true,
      },
    },
    createdBy: {
      select: {
        id: true,
        firstName: true,
        lastName: true,
        role: true,
      },
    },
  };

  constructor(
    private readonly prisma: PrismaService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async create(userId: string, dto: CreateTaskDto) {
    const user = await this.getUserWithFarm(userId);
    this.ensureOwner(user.role);

    const assignedEmployee = await this.getEmployeeForFarm(
      dto.assignedToId,
      user.farmId,
    );

    const createdTask = await this.prisma.task.create({
      data: {
        farmId: user.farmId,
        title: dto.title.trim(),
        description: dto.description?.trim() || null,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : null,
        assignedToId: assignedEmployee.id,
        createdById: user.id,
      },
      include: this.taskInclude,
    });

    await this.notificationsService.createTaskAssignedNotification({
      farmId: user.farmId,
      taskId: createdTask.id,
      taskTitle: createdTask.title,
      assignedToId: createdTask.assignedToId,
      dueDate: createdTask.dueDate,
    });

    return createdTask;
  }

  async findAllForUser(userId: string, query: QueryTasksDto) {
    const user = await this.getUserWithFarm(userId);

    return this.prisma.task.findMany({
      where: {
        farmId: user.farmId,
        ...(user.role === Role.EMPLOYEE ? { assignedToId: user.id } : {}),
        ...(user.role === Role.OWNER && query.assignedToId
          ? { assignedToId: query.assignedToId }
          : {}),
        ...(query.status ? { status: query.status } : {}),
        ...(query.isActive !== undefined ? { isActive: query.isActive } : {}),
      },
      include: this.taskInclude,
      orderBy: [{ isActive: 'desc' }, { dueDate: 'asc' }, { createdAt: 'desc' }],
    });
  }

  async findOneForUser(userId: string, taskId: string) {
    const user = await this.getUserWithFarm(userId);
    const task = await this.getTaskForFarmOrThrow(taskId, user.farmId);

    this.ensureUserCanAccessTask(user, task.assignedToId);

    return task;
  }

  async update(userId: string, taskId: string, dto: UpdateTaskDto) {
    const user = await this.getUserWithFarm(userId);
    this.ensureOwner(user.role);

    const existingTask = await this.getTaskForFarmOrThrow(taskId, user.farmId);

    this.ensureTaskEditable(existingTask.status);

    let nextAssignedToId = existingTask.assignedToId;

    if (dto.assignedToId) {
      const employee = await this.getEmployeeForFarm(dto.assignedToId, user.farmId);
      nextAssignedToId = employee.id;
    }

    const updatedTask = await this.prisma.task.update({
      where: { id: taskId },
      data: {
        ...(dto.assignedToId !== undefined
          ? { assignedToId: nextAssignedToId }
          : {}),
        ...(dto.title !== undefined ? { title: dto.title.trim() } : {}),
        ...(dto.description !== undefined
          ? { description: dto.description?.trim() || null }
          : {}),
        ...(dto.dueDate !== undefined
          ? { dueDate: dto.dueDate ? new Date(dto.dueDate) : null }
          : {}),
      },
      include: this.taskInclude,
    });

    if (updatedTask.assignedToId !== existingTask.assignedToId) {
      await this.notificationsService.createTaskAssignedNotification({
        farmId: user.farmId,
        taskId: updatedTask.id,
        taskTitle: updatedTask.title,
        assignedToId: updatedTask.assignedToId,
        dueDate: updatedTask.dueDate,
      });

      await this.notificationsService.createTaskReassignedNotification({
        farmId: user.farmId,
        taskId: updatedTask.id,
        taskTitle: updatedTask.title,
        previousAssignedToId: existingTask.assignedToId,
      });
    } else {
      await this.notificationsService.createTaskUpdatedNotification({
        farmId: user.farmId,
        taskId: updatedTask.id,
        taskTitle: updatedTask.title,
        assignedToId: updatedTask.assignedToId,
      });
    }

    return updatedTask;
  }

  async updateStatus(
    userId: string,
    taskId: string,
    dto: UpdateTaskStatusDto,
  ) {
    const user = await this.getUserWithFarm(userId);
    const task = await this.getTaskForFarmOrThrow(taskId, user.farmId);

    if (user.role !== Role.EMPLOYEE) {
      throw new ForbiddenException(
        'Doar angajatul asignat poate schimba statusul sarcinii.',
      );
    }

    if (task.assignedToId !== user.id) {
      throw new ForbiddenException(
        'Nu poți modifica statusul unei sarcini care nu îți este atribuită.',
      );
    }

    if (task.status === TaskStatus.CANCELLED) {
      throw new BadRequestException(
        'O sarcină anulată nu mai poate fi modificată.',
      );
    }

    if (task.status === TaskStatus.COMPLETED) {
      throw new BadRequestException(
        'O sarcină finalizată nu mai poate fi modificată.',
      );
    }

    if (
      dto.status !== TaskStatus.IN_PROGRESS &&
      dto.status !== TaskStatus.COMPLETED
    ) {
      throw new BadRequestException(
        'Angajatul poate seta doar statusul IN_PROGRESS sau COMPLETED.',
      );
    }

    if (task.status === TaskStatus.NEW && dto.status === TaskStatus.COMPLETED) {
      throw new BadRequestException(
        'Sarcina trebuie mai întâi începută înainte de a fi marcată ca finalizată.',
      );
    }

    const updatedTask = await this.prisma.task.update({
      where: { id: taskId },
      data: {
        status: dto.status,
        completedAt:
          dto.status === TaskStatus.COMPLETED ? new Date() : null,
      },
      include: this.taskInclude,
    });

    await this.notificationsService.createTaskStatusNotificationForOwner({
      farmId: user.farmId,
      taskId: updatedTask.id,
      taskTitle: updatedTask.title,
      employeeName: `${user.firstName} ${user.lastName}`,
      status: updatedTask.status,
    });

    return updatedTask;
  }

  async cancel(userId: string, taskId: string, dto: CancelTaskDto) {
    const user = await this.getUserWithFarm(userId);
    this.ensureOwner(user.role);

    const task = await this.getTaskForFarmOrThrow(taskId, user.farmId);

    if (task.status === TaskStatus.CANCELLED) {
      throw new BadRequestException('Sarcina este deja anulată.');
    }

    const cancelledTask = await this.prisma.task.update({
      where: { id: taskId },
      data: {
        status: TaskStatus.CANCELLED,
        isActive: false,
        cancelledAt: new Date(),
        cancelReason: dto.reason?.trim() || null,
      },
      include: this.taskInclude,
    });

    await this.notificationsService.createTaskCancelledNotification({
      farmId: user.farmId,
      taskId: cancelledTask.id,
      taskTitle: cancelledTask.title,
      assignedToId: cancelledTask.assignedToId,
    });

    return cancelledTask;
  }

  private async getUserWithFarm(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        role: true,
        firstName: true,
        lastName: true,
        farmId: true,
        farmOwned: {
          select: {
            id: true,
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException('Utilizatorul nu a fost găsit.');
    }

    const farmId =
      user.role === Role.OWNER
        ? (user.farmOwned?.id ?? null)
        : (user.farmId ?? null);

    if (!farmId) {
      throw new NotFoundException(
        'Utilizatorul nu este asociat cu nicio fermă.',
      );
    }

    return {
      ...user,
      farmId,
    };
  }

  private ensureOwner(role: Role) {
    if (role !== Role.OWNER) {
      throw new ForbiddenException(
        'Doar proprietarul fermei poate efectua această acțiune.',
      );
    }
  }

  private async getEmployeeForFarm(employeeId: string, farmId: string) {
    const employee = await this.prisma.user.findFirst({
      where: {
        id: employeeId,
        role: Role.EMPLOYEE,
        isActive: true,
        farmId,
      },
      select: {
        id: true,
      },
    });

    if (!employee) {
      throw new BadRequestException(
        'Angajatul selectat nu există sau nu aparține fermei.',
      );
    }

    return employee;
  }

  private async getTaskForFarmOrThrow(taskId: string, farmId: string) {
    const task = await this.prisma.task.findFirst({
      where: {
        id: taskId,
        farmId,
      },
      include: this.taskInclude,
    });

    if (!task) {
      throw new NotFoundException('Sarcina nu a fost găsită.');
    }

    return task;
  }

  private ensureUserCanAccessTask(
    user: {
      id: string;
      role: Role;
    },
    assignedToId: string,
  ) {
    if (user.role === Role.EMPLOYEE && user.id !== assignedToId) {
      throw new ForbiddenException(
        'Nu ai acces la această sarcină.',
      );
    }
  }

  private ensureTaskEditable(status: TaskStatus) {
    if (status === TaskStatus.CANCELLED) {
      throw new BadRequestException(
        'O sarcină anulată nu mai poate fi modificată.',
      );
    }

    if (status === TaskStatus.COMPLETED) {
      throw new BadRequestException(
        'O sarcină finalizată nu mai poate fi modificată.',
      );
    }
  }
}