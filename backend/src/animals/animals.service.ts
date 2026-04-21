import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'crypto';
import {
  Animal,
  AnimalProductionType,
  AnimalStatus,
  Prisma,
  Role,
} from '@prisma/client';

import { PrismaService } from '../prisma/prisma.service';
import { CreateAnimalDto } from './dto/create-animal.dto';
import { UpdateAnimalDto } from './dto/update-animal.dto';
import { CreateAnimalLogDto } from './dto/create-animal-log.dto';
import { UpdateAnimalLogDto } from './dto/update-animal-log.dto';
import { QueryAnimalLogsDto } from './dto/query-animal-logs.dto';
import { CreateAnimalProductionDto } from './dto/create-animal-production.dto';
import { UpdateAnimalProductionDto } from './dto/update-animal-production.dto';
import { QueryAnimalProductionsDto } from './dto/query-animal-productions.dto';

type UserContext = {
  userId: string;
  role: Role;
  farmId: string;
};

@Injectable()
export class AnimalsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateAnimalDto) {
    const user = await this.getUserContext(userId);

    await this.validateSubdivision(dto.subdivisionId, user.farmId);

    const id = randomUUID();
    const qrCodeValue = `ANIMAL:${id}`;

    try {
      return await this.prisma.animal.create({
        data: {
          id,
          farmId: user.farmId,
          subdivisionId: dto.subdivisionId,
          code: dto.code.trim(),
          name: dto.name?.trim() || null,
          species: dto.species,
          breed: dto.breed.trim(),
          sex: dto.sex,
          birthDate: new Date(dto.birthDate),
          status: AnimalStatus.ACTIVE,
          photoUrl: dto.photoUrl?.trim() || null,
          qrCodeValue,
          notes: dto.notes?.trim() || null,
        },
        include: {
          subdivision: true,
        },
      });
    } catch (e) {
      this.handleAnimalUniqueError(e);
    }
  }

  async findAllForUser(userId: string) {
    const user = await this.getUserContext(userId);

    return this.prisma.animal.findMany({
      where: {
        farmId: user.farmId,
        status: {
          not: AnimalStatus.ARCHIVED,
        },
      },
      include: {
        subdivision: true,
      },
      orderBy: [{ createdAt: 'desc' }],
    });
  }
  async findOneByQrForUser(userId: string, qrCodeValue: string) {
    const user = await this.getUserContext(userId);

    if (!qrCodeValue?.trim()) {
      throw new BadRequestException('QR code value is required');
    }

    const animal = await this.prisma.animal.findFirst({
      where: {
        farmId: user.farmId,
        qrCodeValue: qrCodeValue.trim(),
        status: {
          not: AnimalStatus.ARCHIVED,
        },
      },
      include: {
        subdivision: true,
      },
    });

    if (!animal) {
      throw new NotFoundException('Animal not found for this QR code');
    }

    return animal;
  }

  async findOneForUser(userId: string, animalId: string) {
    const user = await this.getUserContext(userId);
    return this.getAnimalForFarmOrThrow(animalId, user.farmId);
  }

  async update(userId: string, animalId: string, dto: UpdateAnimalDto) {
    const user = await this.getUserContext(userId);
    const animal = await this.getAnimalForFarmOrThrow(animalId, user.farmId);

    this.ensureAnimalNotArchived(animal);

    if (dto.status === AnimalStatus.ARCHIVED && user.role !== Role.OWNER) {
      throw new ForbiddenException('Only owner can archive an animal');
    }

    if (dto.subdivisionId !== undefined) {
      if (user.role !== Role.OWNER) {
        throw new ForbiddenException(
          'Only owner can change animal subdivision',
        );
      }
      await this.validateSubdivision(dto.subdivisionId, user.farmId);
    }

    const data: Prisma.AnimalUpdateInput = {
      ...(dto.code !== undefined ? { code: dto.code.trim() } : {}),
      ...(dto.name !== undefined ? { name: dto.name?.trim() || null } : {}),
      ...(dto.species !== undefined ? { species: dto.species } : {}),
      ...(dto.breed !== undefined ? { breed: dto.breed.trim() } : {}),
      ...(dto.sex !== undefined ? { sex: dto.sex } : {}),
      ...(dto.birthDate !== undefined
        ? { birthDate: new Date(dto.birthDate) }
        : {}),
      ...(dto.subdivisionId !== undefined
        ? { subdivision: { connect: { id: dto.subdivisionId } } }
        : {}),
      ...(dto.status !== undefined ? { status: dto.status } : {}),
      ...(dto.photoUrl !== undefined
        ? { photoUrl: dto.photoUrl?.trim() || null }
        : {}),
      ...(dto.notes !== undefined ? { notes: dto.notes?.trim() || null } : {}),
    };

    try {
      return await this.prisma.animal.update({
        where: { id: animalId },
        data,
        include: {
          subdivision: true,
        },
      });
    } catch (e) {
      this.handleAnimalUniqueError(e);
    }
  }

  async archive(userId: string, animalId: string) {
    const user = await this.getUserContext(userId);

    await this.getAnimalForFarmOrThrow(animalId, user.farmId);

    return this.prisma.animal.update({
      where: { id: animalId },
      data: {
        status: AnimalStatus.ARCHIVED,
      },
      include: {
        subdivision: true,
      },
    });
  }

  async createLog(userId: string, animalId: string, dto: CreateAnimalLogDto) {
    const user = await this.getUserContext(userId);
    const animal = await this.getAnimalForFarmOrThrow(animalId, user.farmId);

    this.ensureAnimalNotArchived(animal);

    if (dto.clientOperationId) {
      const existingLog = await this.prisma.animalLog.findFirst({
        where: {
          animalId: animal.id,
          clientOperationId: dto.clientOperationId,
        },
        include: {
          createdBy: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
              role: true,
            },
          },
        },
      });

      if (existingLog) {
        return existingLog;
      }
    }

    return this.prisma.animalLog.create({
      data: {
        animalId: animal.id,
        clientOperationId: dto.clientOperationId ?? null,
        type: dto.type,
        title: dto.title.trim(),
        description: dto.description?.trim() || null,
        eventDate: new Date(dto.eventDate),
        numericValue: dto.numericValue ?? null,
        unit: dto.unit?.trim() || null,
        createdById: user.userId,
      },
      include: {
        createdBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            role: true,
          },
        },
      },
    });
  }

  async findLogs(userId: string, animalId: string, query: QueryAnimalLogsDto) {
    const user = await this.getUserContext(userId);
    await this.getAnimalForFarmOrThrow(animalId, user.farmId);

    return this.prisma.animalLog.findMany({
      where: {
        animalId,
        ...(query.type !== undefined ? { type: query.type } : {}),
      },
      include: {
        createdBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            role: true,
          },
        },
      },
      orderBy: [{ eventDate: 'desc' }, { createdAt: 'desc' }],
    });
  }

  async findOneLog(userId: string, logId: string) {
    const user = await this.getUserContext(userId);
    return this.getLogForFarmOrThrow(logId, user.farmId);
  }

  async updateLog(userId: string, logId: string, dto: UpdateAnimalLogDto) {
    const user = await this.getUserContext(userId);
    const log = await this.getLogForFarmOrThrow(logId, user.farmId);

    this.ensureAnimalNotArchived(log.animal);

    return this.prisma.animalLog.update({
      where: { id: logId },
      data: {
        ...(dto.type !== undefined ? { type: dto.type } : {}),
        ...(dto.title !== undefined ? { title: dto.title.trim() } : {}),
        ...(dto.description !== undefined
          ? { description: dto.description?.trim() || null }
          : {}),
        ...(dto.eventDate !== undefined
          ? { eventDate: new Date(dto.eventDate) }
          : {}),
        ...(dto.numericValue !== undefined
          ? { numericValue: dto.numericValue }
          : {}),
        ...(dto.unit !== undefined ? { unit: dto.unit?.trim() || null } : {}),
      },
      include: {
        createdBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            role: true,
          },
        },
      },
    });
  }

  async removeLog(userId: string, logId: string) {
    const user = await this.getUserContext(userId);

    await this.getLogForFarmOrThrow(logId, user.farmId);

    return this.prisma.animalLog.delete({
      where: { id: logId },
    });
  }

  async createProduction(
    userId: string,
    animalId: string,
    dto: CreateAnimalProductionDto,
  ) {
    const user = await this.getUserContext(userId);
    const animal = await this.getAnimalForFarmOrThrow(animalId, user.farmId);

    this.ensureAnimalNotArchived(animal);

    if (dto.subdivisionId) {
      await this.validateSubdivision(dto.subdivisionId, user.farmId);
    }

    const normalizedUnit = this.resolveProductionUnitForCreate(
      dto.metricType,
      dto.unit,
    );

    if (dto.clientOperationId) {
      const existingProduction = await this.prisma.animalProduction.findFirst({
        where: {
          animalId: animal.id,
          clientOperationId: dto.clientOperationId,
        },
        include: {
          subdivision: true,
          createdBy: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
              role: true,
            },
          },
        },
      });

      if (existingProduction) {
        return existingProduction;
      }
    }

    return this.prisma.animalProduction.create({
      data: {
        animalId: animal.id,
        farmId: user.farmId,
        clientOperationId: dto.clientOperationId ?? null,
        subdivisionId: dto.subdivisionId ?? animal.subdivisionId,
        metricType: dto.metricType,
        quantity: dto.quantity,
        unit: normalizedUnit,
        eventDate: new Date(dto.eventDate),
        notes: dto.notes?.trim() || null,
        createdById: user.userId,
      },
      include: {
        subdivision: true,
        createdBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            role: true,
          },
        },
      },
    });
  }

  async findProductions(
    userId: string,
    animalId: string,
    query: QueryAnimalProductionsDto,
  ) {
    const user = await this.getUserContext(userId);
    await this.getAnimalForFarmOrThrow(animalId, user.farmId);

    return this.prisma.animalProduction.findMany({
      where: {
        animalId,
        ...(query.metricType !== undefined
          ? { metricType: query.metricType }
          : {}),
      },
      include: {
        subdivision: true,
        createdBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            role: true,
          },
        },
      },
      orderBy: [{ eventDate: query.sortAsc ? 'asc' : 'desc' }, { createdAt: 'desc' }],
    });
  }

  async findOneProduction(userId: string, productionId: string) {
    const user = await this.getUserContext(userId);
    return this.getProductionForFarmOrThrow(productionId, user.farmId);
  }

  async updateProduction(
    userId: string,
    productionId: string,
    dto: UpdateAnimalProductionDto,
  ) {
    const user = await this.getUserContext(userId);
    const production = await this.getProductionForFarmOrThrow(
      productionId,
      user.farmId,
    );

    this.ensureAnimalNotArchived(production.animal);

    if (dto.subdivisionId !== undefined) {
      await this.validateSubdivision(dto.subdivisionId, user.farmId);
    }

    const nextMetricType = dto.metricType ?? production.metricType;
    const nextUnitInput = dto.unit ?? production.unit;
    const normalizedUnit = this.resolveProductionUnitForUpdate(
      nextMetricType,
      nextUnitInput,
    );

    return this.prisma.animalProduction.update({
      where: { id: productionId },
      data: {
        ...(dto.metricType !== undefined ? { metricType: dto.metricType } : {}),
        ...(dto.quantity !== undefined ? { quantity: dto.quantity } : {}),
        ...(dto.metricType !== undefined || dto.unit !== undefined
          ? { unit: normalizedUnit }
          : {}),
        ...(dto.eventDate !== undefined
          ? { eventDate: new Date(dto.eventDate) }
          : {}),
        ...(dto.subdivisionId !== undefined
          ? { subdivisionId: dto.subdivisionId }
          : {}),
        ...(dto.notes !== undefined ? { notes: dto.notes?.trim() || null } : {}),
      },
      include: {
        subdivision: true,
        createdBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            role: true,
          },
        },
      },
    });
  }

  async removeProduction(userId: string, productionId: string) {
    const user = await this.getUserContext(userId);

    await this.getProductionForFarmOrThrow(productionId, user.farmId);

    return this.prisma.animalProduction.delete({
      where: { id: productionId },
    });
  }

  private async getUserContext(userId: string): Promise<UserContext> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        farmOwned: {
          select: { id: true },
        },
      },
    });

    if (!user || !user.isActive) {
      throw new NotFoundException('User not found');
    }

    if (user.role === Role.ADMIN) {
      throw new ForbiddenException(
        'Admin access is not available for this module',
      );
    }

    let farmId: string | null = null;

    if (user.role === Role.OWNER) {
      farmId = user.farmOwned?.id ?? null;
    } else if (user.role === Role.EMPLOYEE) {
      farmId = user.farmId ?? null;
    }

    if (!farmId) {
      throw new NotFoundException('Farm not found for this user');
    }

    return {
      userId: user.id,
      role: user.role,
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
    });

    if (!subdivision) {
      throw new NotFoundException(
        'Subdivision not found in your farm or is inactive',
      );
    }

    return subdivision;
  }

  private async getAnimalForFarmOrThrow(animalId: string, farmId: string) {
    const animal = await this.prisma.animal.findFirst({
      where: {
        id: animalId,
        farmId,
      },
      include: {
        subdivision: true,
      },
    });

    if (!animal) {
      throw new NotFoundException('Animal not found');
    }

    return animal;
  }

  private async getLogForFarmOrThrow(logId: string, farmId: string) {
    const log = await this.prisma.animalLog.findFirst({
      where: {
        id: logId,
        animal: {
          farmId,
        },
      },
      include: {
        animal: true,
        createdBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            role: true,
          },
        },
      },
    });

    if (!log) {
      throw new NotFoundException('Animal log not found');
    }

    return log;
  }

  private async getProductionForFarmOrThrow(
    productionId: string,
    farmId: string,
  ) {
    const production = await this.prisma.animalProduction.findFirst({
      where: {
        id: productionId,
        farmId,
      },
      include: {
        animal: true,
        subdivision: true,
        createdBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            role: true,
          },
        },
      },
    });

    if (!production) {
      throw new NotFoundException('Animal production entry not found');
    }

    return production;
  }

  private ensureAnimalNotArchived(animal: Animal) {
    if (animal.status === AnimalStatus.ARCHIVED) {
      throw new BadRequestException('Archived animal cannot be modified');
    }
  }

  private resolveProductionUnitForCreate(
    metricType: AnimalProductionType,
    unit: string,
  ) {
    const normalizedInput = unit.trim().toLowerCase();
    const fixedUnit = this.getFixedUnit(metricType);

    if (fixedUnit) {
      if (normalizedInput !== fixedUnit) {
        throw new BadRequestException(
          `Invalid unit for ${metricType}. Use "${fixedUnit}" and convert value accordingly.`,
        );
      }

      return fixedUnit;
    }

    return unit.trim();
  }

  private resolveProductionUnitForUpdate(
    metricType: AnimalProductionType,
    unit: string,
  ) {
    const normalizedInput = unit.trim().toLowerCase();
    const fixedUnit = this.getFixedUnit(metricType);

    if (fixedUnit) {
      if (normalizedInput !== fixedUnit) {
        throw new BadRequestException(
          `Invalid unit for ${metricType}. Use "${fixedUnit}" and convert value accordingly.`,
        );
      }

      return fixedUnit;
    }

    return unit.trim();
  }

  private getFixedUnit(metricType: AnimalProductionType) {
    if (metricType === AnimalProductionType.MILK) {
      return 'l';
    }

    if (metricType === AnimalProductionType.EGGS) {
      return 'pcs';
    }

    if (
      metricType === AnimalProductionType.MEAT ||
      metricType === AnimalProductionType.WOOL
    ) {
      return 'kg';
    }

    return null;
  }

  private handleAnimalUniqueError(e: unknown): never {
    if (
      e instanceof Prisma.PrismaClientKnownRequestError &&
      e.code === 'P2002'
    ) {
      const target = e.meta?.target as string[] | undefined;

      if (target?.includes('code')) {
        throw new ConflictException('Animal code already exists in this farm');
      }

      if (target?.includes('qrCodeValue')) {
        throw new ConflictException('QR code value already exists');
      }

      throw new ConflictException('Unique constraint violation');
    }

    throw e;
  }
}
