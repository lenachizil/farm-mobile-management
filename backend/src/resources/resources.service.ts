import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, ResourceMovementType, Role } from '@prisma/client';

import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';

import { CreateResourceDto } from './dto/create-resource.dto';
import { UpdateResourceDto } from './dto/update-resource.dto';
import { CreateResourceMovementDto } from './dto/create-resource-movement.dto';
import { QueryResourcesDto } from './dto/query-resources.dto';
import { QueryResourceMovementsDto } from './dto/query-resource-movements.dto';

@Injectable()
export class ResourcesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async create(userId: string, dto: CreateResourceDto) {
    const user = await this.getUserWithFarm(userId);

    if (dto.subdivisionId) {
      await this.validateSubdivision(dto.subdivisionId, user.farmId);
    }

    try {
      return await this.prisma.resource.create({
        data: {
          farmId: user.farmId,
          subdivisionId: dto.subdivisionId ?? null,
          name: dto.name.trim(),
          category: dto.category,
          unit: dto.unit.trim(),
          currentStock: dto.currentStock,
          minimumStock: dto.minimumStock,
          notes: dto.notes?.trim() || null,
        },
        include: {
          subdivision: true,
        },
      });
    } catch (error) {
      this.throwIfResourceNameUniqueError(error);
      throw error;
    }
  }

  async findAllForUser(userId: string, query: QueryResourcesDto) {
    const user = await this.getUserWithFarm(userId);

    const resources = await this.prisma.resource.findMany({
      where: {
        farmId: user.farmId,
        ...(query.category ? { category: query.category } : {}),
        ...(query.isActive !== undefined
          ? { isActive: query.isActive === 'true' }
          : {}),
        ...(query.subdivisionId ? { subdivisionId: query.subdivisionId } : {}),
      },
      include: {
        subdivision: true,
      },
      orderBy: [{ isActive: 'desc' }, { updatedAt: 'desc' }],
    });

    if (query.lowStockOnly === 'true') {
      return resources.filter(
        (resource) => resource.currentStock <= resource.minimumStock,
      );
    }

    return resources;
  }

  async findOneForUser(userId: string, resourceId: string) {
    const user = await this.getUserWithFarm(userId);

    const resource = await this.prisma.resource.findFirst({
      where: {
        id: resourceId,
        farmId: user.farmId,
      },
      include: {
        subdivision: true,
      },
    });

    if (!resource) {
      throw new NotFoundException('Resursa nu a fost găsită.');
    }

    return resource;
  }

  async update(userId: string, resourceId: string, dto: UpdateResourceDto) {
    const user = await this.getUserWithFarm(userId);

    await this.ensureResourceBelongsToFarm(resourceId, user.farmId);

    if (dto.subdivisionId) {
      await this.validateSubdivision(dto.subdivisionId, user.farmId);
    }

    try {
      return await this.prisma.resource.update({
        where: { id: resourceId },
        data: {
          ...(dto.name !== undefined ? { name: dto.name.trim() } : {}),
          ...(dto.category !== undefined ? { category: dto.category } : {}),
          ...(dto.unit !== undefined ? { unit: dto.unit.trim() } : {}),
          ...(dto.minimumStock !== undefined
            ? { minimumStock: dto.minimumStock }
            : {}),
          ...(dto.subdivisionId !== undefined
            ? { subdivisionId: dto.subdivisionId || null }
            : {}),
          ...(dto.notes !== undefined
            ? { notes: dto.notes?.trim() || null }
            : {}),
        },
        include: {
          subdivision: true,
        },
      });
    } catch (error) {
      this.throwIfResourceNameUniqueError(error);
      throw error;
    }
  }

  async archive(userId: string, resourceId: string) {
    const user = await this.getUserWithFarm(userId);

    await this.ensureResourceBelongsToFarm(resourceId, user.farmId);

    return this.prisma.resource.update({
      where: { id: resourceId },
      data: {
        isActive: false,
      },
    });
  }

  async createMovement(
    userId: string,
    resourceId: string,
    dto: CreateResourceMovementDto,
  ) {
    const user = await this.getUserWithFarm(userId);

    const resource = await this.prisma.resource.findFirst({
      where: {
        id: resourceId,
        farmId: user.farmId,
      },
      select: {
        id: true,
        farmId: true,
        name: true,
        currentStock: true,
        minimumStock: true,
        isActive: true,
        subdivisionId: true,
      },
    });

    if (!resource) {
      throw new NotFoundException('Resursa nu a fost găsită.');
    }

    if (!resource.isActive) {
      throw new BadRequestException(
        'Nu poți înregistra mișcări pentru o resursă arhivată.',
      );
    }

    if (dto.subdivisionId) {
      await this.validateSubdivision(dto.subdivisionId, user.farmId);
    }

    if (dto.clientOperationId) {
      const existingMovement = await this.prisma.resourceStockMovement.findFirst({
        where: {
          resourceId: resource.id,
          clientOperationId: dto.clientOperationId,
        },
      });

      if (existingMovement) {
        const currentResource = await this.prisma.resource.findUnique({
          where: { id: resource.id },
          include: { subdivision: true },
        });

        if (!currentResource) {
          throw new NotFoundException('Resursa nu a fost găsită.');
        }

        return {
          movement: existingMovement,
          resource: currentResource,
        };
      }
    }

    const newStock = this.calculateNewStock(
      resource.currentStock,
      dto.type,
      dto.quantity,
    );

    const result = await this.prisma.$transaction(async (tx) => {
      const movement = await tx.resourceStockMovement.create({
        data: {
          resourceId: resource.id,
          clientOperationId: dto.clientOperationId ?? null,
          subdivisionId: dto.subdivisionId ?? resource.subdivisionId ?? null,
          type: dto.type,
          quantity: dto.quantity,
          reason: dto.reason?.trim() || null,
          notes: dto.notes?.trim() || null,
          performedById: userId,
        },
      });

      const updatedResource = await tx.resource.update({
        where: { id: resource.id },
        data: {
          currentStock: newStock,
        },
        include: {
          subdivision: true,
        },
      });

      return {
        movement,
        resource: updatedResource,
        lowStockReached:
          resource.currentStock > resource.minimumStock &&
          newStock <= resource.minimumStock,
        resourceName: resource.name,
        minimumStock: resource.minimumStock,
        farmId: resource.farmId,
        resourceId: resource.id,
        newStock,
      };
    });

    if (result.lowStockReached) {
      await this.notificationsService.createLowStockNotification({
        farmId: result.farmId,
        resourceId: result.resourceId,
        resourceName: result.resourceName,
        currentStock: result.newStock,
        minimumStock: result.minimumStock,
      });
    }

    return {
      movement: result.movement,
      resource: result.resource,
    };
  }

  async findMovements(
    userId: string,
    resourceId: string,
    query: QueryResourceMovementsDto,
  ) {
    const user = await this.getUserWithFarm(userId);

    await this.ensureResourceBelongsToFarm(resourceId, user.farmId);

    return this.prisma.resourceStockMovement.findMany({
      where: {
        resourceId,
        ...(query.type ? { type: query.type } : {}),
      },
      include: {
        performedBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            role: true,
          },
        },
        subdivision: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOneMovement(userId: string, movementId: string) {
    const user = await this.getUserWithFarm(userId);

    const movement = await this.prisma.resourceStockMovement.findFirst({
      where: {
        id: movementId,
        resource: {
          farmId: user.farmId,
        },
      },
      include: {
        resource: true,
        performedBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            role: true,
          },
        },
        subdivision: true,
      },
    });

    if (!movement) {
      throw new NotFoundException('Mișcarea de stoc nu a fost găsită.');
    }

    return movement;
  }

  private calculateNewStock(
    currentStock: number,
    type: ResourceMovementType,
    quantity: number,
  ) {
    if (type === ResourceMovementType.IN) {
      return currentStock + quantity;
    }

    if (type === ResourceMovementType.OUT) {
      if (quantity > currentStock) {
        throw new BadRequestException(
          'Cantitatea de consum depășește stocul curent.',
        );
      }

      return currentStock - quantity;
    }

    if (type === ResourceMovementType.ADJUSTMENT) {
      return quantity;
    }

    return currentStock;
  }

  private async getUserWithFarm(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        role: true,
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

  private async validateSubdivision(subdivisionId: string, farmId: string) {
    const subdivision = await this.prisma.subdivision.findFirst({
      where: {
        id: subdivisionId,
        farmId,
        isActive: true,
      },
      select: {
        id: true,
      },
    });

    if (!subdivision) {
      throw new BadRequestException(
        'Subdiviziunea selectată nu există sau nu aparține fermei.',
      );
    }
  }

  private async ensureResourceBelongsToFarm(
    resourceId: string,
    farmId: string,
  ) {
    const resource = await this.prisma.resource.findFirst({
      where: {
        id: resourceId,
        farmId,
      },
      select: {
        id: true,
      },
    });

    if (!resource) {
      throw new NotFoundException('Resursa nu a fost găsită.');
    }
  }

  private throwIfResourceNameUniqueError(error: unknown) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      throw new BadRequestException(
        'Există deja o resursă cu această denumire în fermă.',
      );
    }
  }
}
