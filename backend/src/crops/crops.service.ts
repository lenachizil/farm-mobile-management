import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CropStatus, Prisma, Role } from '@prisma/client';

import { PrismaService } from '../prisma/prisma.service';

import { CreateCropDto } from './dto/create-crop.dto';
import { UpdateCropDto } from './dto/update-crop.dto';
import { QueryCropsDto } from './dto/query-crops.dto';
import { CreateCropLogDto } from './dto/create-crop-log.dto';
import { UpdateCropLogDto } from './dto/update-crop-log.dto';
import { QueryCropLogsDto } from './dto/query-crop-logs.dto';
import { CreateHarvestEntryDto } from './dto/create-harvest-entry.dto';
import { UpdateHarvestEntryDto } from './dto/update-harvest-entry.dto';
import { QueryHarvestEntriesDto } from './dto/query-harvest-entries.dto';

type UserContext = {
  userId: string;
  role: Role;
  farmId: string;
};

@Injectable()
export class CropsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateCropDto) {
    const user = await this.getUserContext(userId);

    this.ensureEmployeeCanUseSubdivision(user, dto.subdivisionId);
    await this.validateSubdivision(dto.subdivisionId, user.farmId);

    try {
      return await this.prisma.crop.create({
        data: {
          farm: { connect: { id: user.farmId } },
          subdivision: { connect: { id: dto.subdivisionId } },
          name: dto.name.trim(),
          variety: dto.variety?.trim() || null,
          seasonYear: dto.seasonYear,
          plantedAt: new Date(dto.plantedAt),
          expectedHarvestStart: dto.expectedHarvestStart
            ? new Date(dto.expectedHarvestStart)
            : null,
          expectedHarvestEnd: dto.expectedHarvestEnd
            ? new Date(dto.expectedHarvestEnd)
            : null,
          actualHarvestEnd: dto.actualHarvestEnd
            ? new Date(dto.actualHarvestEnd)
            : null,
          area: dto.area,
          areaUnit: dto.areaUnit.trim(),
          unit: dto.unit.trim(),
          status: CropStatus.ACTIVE,
          notes: dto.notes?.trim() || null,
          isActive: true,
        },
        include: {
          subdivision: true,
        },
      });
    } catch (e) {
      this.handleCropUniqueError(e);
    }
  }

  async findAllForUser(userId: string, query: QueryCropsDto) {
    const user = await this.getUserContext(userId);

    const where: Prisma.CropWhereInput = {
      farmId: user.farmId,
      ...(query.subdivisionId ? { subdivisionId: query.subdivisionId } : {}),
      ...(query.seasonYear !== undefined
        ? { seasonYear: query.seasonYear }
        : {}),
      ...(query.isActive !== undefined ? { isActive: query.isActive } : {}),
    };

    if (query.status) {
      where.status = query.status;
    } else {
      where.status = { not: CropStatus.ARCHIVED };
    }

    return this.prisma.crop.findMany({
      where,
      include: {
        subdivision: true,
        _count: {
          select: {
            harvestEntries: true,
            logs: true,
          },
        },
      },
      orderBy: [{ createdAt: 'desc' }],
    });
  }

  async findOneForUser(userId: string, cropId: string) {
    const user = await this.getUserContext(userId);
    const crop = await this.getCropForFarmOrThrow(cropId, user.farmId);

    this.ensureEmployeeCanAccessCrop(user, crop.subdivisionId);

    const totalHarvest = await this.prisma.harvestEntry.aggregate({
      where: { cropId: crop.id },
      _sum: { quantity: true },
    });

    return {
      ...crop,
      totalHarvestQuantity: totalHarvest._sum.quantity ?? 0,
    };
  }

  async update(userId: string, cropId: string, dto: UpdateCropDto) {
    const user = await this.getUserContext(userId);
    const crop = await this.getCropForFarmOrThrow(cropId, user.farmId);

    this.ensureEmployeeCanAccessCrop(user, crop.subdivisionId);
    this.ensureCropNotArchived(crop);

    if (dto.subdivisionId !== undefined) {
      if (user.role !== Role.OWNER) {
        throw new ForbiddenException(
          'Only owner can change crop subdivision',
        );
      }

      this.ensureEmployeeCanUseSubdivision(user, dto.subdivisionId);
      await this.validateSubdivision(dto.subdivisionId, user.farmId);
    }

    if (dto.status === CropStatus.ARCHIVED && user.role !== Role.OWNER) {
      throw new ForbiddenException('Only owner can archive a crop');
    }

    const data: Prisma.CropUpdateInput = {
      ...(dto.subdivisionId !== undefined
        ? { subdivision: { connect: { id: dto.subdivisionId } } }
        : {}),
      ...(dto.name !== undefined ? { name: dto.name.trim() } : {}),
      ...(dto.variety !== undefined
        ? { variety: dto.variety?.trim() || null }
        : {}),
      ...(dto.seasonYear !== undefined ? { seasonYear: dto.seasonYear } : {}),
      ...(dto.plantedAt !== undefined
        ? { plantedAt: new Date(dto.plantedAt) }
        : {}),
      ...(dto.expectedHarvestStart !== undefined
        ? {
            expectedHarvestStart: dto.expectedHarvestStart
              ? new Date(dto.expectedHarvestStart)
              : null,
          }
        : {}),
      ...(dto.expectedHarvestEnd !== undefined
        ? {
            expectedHarvestEnd: dto.expectedHarvestEnd
              ? new Date(dto.expectedHarvestEnd)
              : null,
          }
        : {}),
      ...(dto.actualHarvestEnd !== undefined
        ? {
            actualHarvestEnd: dto.actualHarvestEnd
              ? new Date(dto.actualHarvestEnd)
              : null,
          }
        : {}),
      ...(dto.area !== undefined ? { area: dto.area } : {}),
      ...(dto.areaUnit !== undefined ? { areaUnit: dto.areaUnit.trim() } : {}),
      ...(dto.unit !== undefined ? { unit: dto.unit.trim() } : {}),
      ...(dto.status !== undefined ? { status: dto.status } : {}),
      ...(dto.notes !== undefined ? { notes: dto.notes?.trim() || null } : {}),
    };

    if (dto.status === CropStatus.ARCHIVED) {
      data.isActive = false;
    }

    if (dto.status && dto.status !== CropStatus.ARCHIVED) {
      data.isActive = true;
    }

    try {
      return await this.prisma.crop.update({
        where: { id: cropId },
        data,
        include: {
          subdivision: true,
        },
      });
    } catch (e) {
      this.handleCropUniqueError(e);
    }
  }

  async archive(userId: string, cropId: string) {
    const user = await this.getUserContext(userId);
    const crop = await this.getCropForFarmOrThrow(cropId, user.farmId);

    this.ensureEmployeeCanAccessCrop(user, crop.subdivisionId);

    if (crop.status === CropStatus.ARCHIVED) {
      return crop;
    }

    return this.prisma.crop.update({
      where: { id: cropId },
      data: {
        status: CropStatus.ARCHIVED,
        isActive: false,
      },
      include: {
        subdivision: true,
      },
    });
  }

  async createLog(userId: string, cropId: string, dto: CreateCropLogDto) {
    const user = await this.getUserContext(userId);
    const crop = await this.getCropForFarmOrThrow(cropId, user.farmId);

    this.ensureEmployeeCanAccessCrop(user, crop.subdivisionId);
    this.ensureCropNotArchived(crop);

    if (dto.clientOperationId) {
      const existingLog = await this.prisma.cropLog.findFirst({
        where: {
          cropId: crop.id,
          clientOperationId: dto.clientOperationId,
        },
        include: {
          createdBy: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
            },
          },
        },
      });

      if (existingLog) {
        return existingLog;
      }
    }

    return this.prisma.cropLog.create({
      data: {
        crop: { connect: { id: crop.id } },
        clientOperationId: dto.clientOperationId ?? null,
        type: dto.type,
        title: dto.title.trim(),
        description: dto.description?.trim() || null,
        eventDate: new Date(dto.eventDate),
        numericValue: dto.numericValue ?? null,
        unit: dto.unit?.trim() || null,
        createdBy: { connect: { id: user.userId } },
      },
      include: {
        createdBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });
  }

  async findLogs(userId: string, cropId: string, query: QueryCropLogsDto) {
    const user = await this.getUserContext(userId);
    const crop = await this.getCropForFarmOrThrow(cropId, user.farmId);

    this.ensureEmployeeCanAccessCrop(user, crop.subdivisionId);

    return this.prisma.cropLog.findMany({
      where: {
        cropId: crop.id,
        ...(query.type ? { type: query.type } : {}),
      },
      include: {
        createdBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
      orderBy: [{ eventDate: query.sortAsc ? 'asc' : 'desc' }],
    });
  }

  async findOneLog(userId: string, logId: string) {
    const user = await this.getUserContext(userId);
    const log = await this.getCropLogForFarmOrThrow(logId, user.farmId);

    this.ensureEmployeeCanAccessCrop(user, log.crop.subdivisionId);

    return log;
  }

  async updateLog(userId: string, logId: string, dto: UpdateCropLogDto) {
    const user = await this.getUserContext(userId);
    const log = await this.getCropLogForFarmOrThrow(logId, user.farmId);

    this.ensureEmployeeCanAccessCrop(user, log.crop.subdivisionId);
    this.ensureCropNotArchived(log.crop);

    const data: Prisma.CropLogUpdateInput = {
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
    };

    return this.prisma.cropLog.update({
      where: { id: logId },
      data,
      include: {
        createdBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });
  }

  async removeLog(userId: string, logId: string) {
    const user = await this.getUserContext(userId);
    const log = await this.getCropLogForFarmOrThrow(logId, user.farmId);

    this.ensureEmployeeCanAccessCrop(user, log.crop.subdivisionId);

    return this.prisma.cropLog.delete({
      where: { id: logId },
    });
  }

  async createHarvestEntry(
    userId: string,
    cropId: string,
    dto: CreateHarvestEntryDto,
  ) {
    const user = await this.getUserContext(userId);
    const crop = await this.getCropForFarmOrThrow(cropId, user.farmId);

    this.ensureEmployeeCanAccessCrop(user, crop.subdivisionId);
    this.ensureCropCanAcceptHarvestEntries(crop);

    if (dto.clientOperationId) {
      const existingEntry = await this.prisma.harvestEntry.findFirst({
        where: {
          cropId: crop.id,
          clientOperationId: dto.clientOperationId,
        },
        include: {
          createdBy: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
            },
          },
        },
      });

      if (existingEntry) {
        return existingEntry;
      }
    }

    return this.prisma.harvestEntry.create({
      data: {
        crop: { connect: { id: crop.id } },
        clientOperationId: dto.clientOperationId ?? null,
        quantity: dto.quantity,
        harvestDate: new Date(dto.harvestDate),
        qualityGrade: dto.qualityGrade?.trim() || null,
        notes: dto.notes?.trim() || null,
        createdBy: { connect: { id: user.userId } },
      },
      include: {
        createdBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });
  }

  async findHarvestEntries(
    userId: string,
    cropId: string,
    query: QueryHarvestEntriesDto,
  ) {
    const user = await this.getUserContext(userId);
    const crop = await this.getCropForFarmOrThrow(cropId, user.farmId);

    this.ensureEmployeeCanAccessCrop(user, crop.subdivisionId);

    return this.prisma.harvestEntry.findMany({
      where: {
        cropId: crop.id,
      },
      include: {
        createdBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
      orderBy: [{ harvestDate: query.sortAsc ? 'asc' : 'desc' }],
    });
  }

  async findOneHarvestEntry(userId: string, entryId: string) {
    const user = await this.getUserContext(userId);
    const entry = await this.getHarvestEntryForFarmOrThrow(
      entryId,
      user.farmId,
    );

    this.ensureEmployeeCanAccessCrop(user, entry.crop.subdivisionId);

    return entry;
  }

  async updateHarvestEntry(
    userId: string,
    entryId: string,
    dto: UpdateHarvestEntryDto,
  ) {
    const user = await this.getUserContext(userId);
    const entry = await this.getHarvestEntryForFarmOrThrow(
      entryId,
      user.farmId,
    );

    this.ensureEmployeeCanAccessCrop(user, entry.crop.subdivisionId);
    this.ensureCropCanAcceptHarvestEntries(entry.crop);

    const data: Prisma.HarvestEntryUpdateInput = {
      ...(dto.quantity !== undefined ? { quantity: dto.quantity } : {}),
      ...(dto.harvestDate !== undefined
        ? { harvestDate: new Date(dto.harvestDate) }
        : {}),
      ...(dto.qualityGrade !== undefined
        ? { qualityGrade: dto.qualityGrade?.trim() || null }
        : {}),
      ...(dto.notes !== undefined ? { notes: dto.notes?.trim() || null } : {}),
    };

    return this.prisma.harvestEntry.update({
      where: { id: entryId },
      data,
      include: {
        createdBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });
  }

  async removeHarvestEntry(userId: string, entryId: string) {
    const user = await this.getUserContext(userId);
    const entry = await this.getHarvestEntryForFarmOrThrow(
      entryId,
      user.farmId,
    );

    this.ensureEmployeeCanAccessCrop(user, entry.crop.subdivisionId);

    return this.prisma.harvestEntry.delete({
      where: { id: entryId },
    });
  }

  private async getUserContext(userId: string): Promise<UserContext> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        role: true,
        farmId: true,
        subdivisionId: true,
        farmOwned: {
          select: {
            id: true,
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.role === Role.OWNER) {
      if (!user.farmOwned?.id) {
        throw new NotFoundException('Farm not found for owner');
      }

      return {
        userId: user.id,
        role: user.role,
        farmId: user.farmOwned.id,
      };
    }

    if (!user.farmId) {
      throw new ForbiddenException('User is not assigned to a farm');
    }

    return {
      userId: user.id,
      role: user.role,
      farmId: user.farmId,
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
      throw new BadRequestException(
        'Subdivision not found or not active for this farm',
      );
    }

    return subdivision;
  }

  private async getCropForFarmOrThrow(cropId: string, farmId: string) {
    const crop = await this.prisma.crop.findFirst({
      where: {
        id: cropId,
        farmId,
      },
      include: {
        subdivision: true,
        _count: {
          select: {
            harvestEntries: true,
            logs: true,
          },
        },
      },
    });

    if (!crop) {
      throw new NotFoundException('Crop not found');
    }

    return crop;
  }

  private async getCropLogForFarmOrThrow(logId: string, farmId: string) {
    const log = await this.prisma.cropLog.findFirst({
      where: {
        id: logId,
        crop: {
          farmId,
        },
      },
      include: {
        crop: {
          include: {
            subdivision: true,
          },
        },
        createdBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    if (!log) {
      throw new NotFoundException('Crop log not found');
    }

    return log;
  }

  private async getHarvestEntryForFarmOrThrow(entryId: string, farmId: string) {
    const entry = await this.prisma.harvestEntry.findFirst({
      where: {
        id: entryId,
        crop: {
          farmId,
        },
      },
      include: {
        crop: {
          include: {
            subdivision: true,
          },
        },
        createdBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    if (!entry) {
      throw new NotFoundException('Harvest entry not found');
    }

    return entry;
  }

  private ensureCropNotArchived(crop: {
    status: CropStatus;
    isActive: boolean;
  }) {
    if (crop.status === CropStatus.ARCHIVED || !crop.isActive) {
      throw new BadRequestException('Archived crop cannot be modified');
    }
  }

  private ensureCropCanAcceptHarvestEntries(crop: {
    status: CropStatus;
    isActive: boolean;
  }) {
    if (crop.status === CropStatus.ARCHIVED || !crop.isActive) {
      throw new BadRequestException(
        'Cannot add harvest entries to an archived crop',
      );
    }

    if (crop.status === CropStatus.FAILED) {
      throw new BadRequestException(
        'Cannot add harvest entries to a failed crop',
      );
    }
  }

  private ensureEmployeeCanUseSubdivision(
    user: UserContext,
    subdivisionId: string,
  ) {
    void user;
    void subdivisionId;
  }

  private ensureEmployeeCanAccessCrop(
    user: UserContext,
    cropSubdivisionId: string,
  ) {
    void user;
    void cropSubdivisionId;
  }

  private handleCropUniqueError(error: unknown): never {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      throw new BadRequestException(
        'A crop with the same name already exists in this subdivision for the selected season',
      );
    }

    throw error;
  }
}
