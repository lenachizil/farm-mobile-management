import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { AnimalSpecies, ResourceMovementType, Role } from '@prisma/client';

import { PrismaService } from '../prisma/prisma.service';

import {
  QueryAnimalsProductionReportDto,
  QueryCropsProductionReportDto,
  QueryResourcesConsumptionReportDto,
} from './dto';

@Injectable()
export class ReportsService {
  constructor(private readonly prisma: PrismaService) {}

  async getCropsProduction(
    userId: string,
    query: QueryCropsProductionReportDto,
  ) {
    const farmId = await this.getOwnerFarmId(userId);
    const period = this.buildPeriod(query.fromDate, query.toDate);

    const where = {
      harvestDate: { gte: period.from, lte: period.to },
      crop: {
        farmId,
        ...(query.cropId ? { id: query.cropId } : {}),
      },
    };

    const grouped = await this.prisma.harvestEntry.groupBy({
      by: ['cropId'],
      where,
      _sum: { quantity: true },
      _count: { _all: true },
      orderBy: {
        _sum: {
          quantity: 'desc',
        },
      },
    });

    const cropIds = grouped.map((row) => row.cropId);
    const crops = cropIds.length
      ? await this.prisma.crop.findMany({
          where: { id: { in: cropIds } },
          select: {
            id: true,
            name: true,
            variety: true,
            unit: true,
            subdivision: {
              select: { id: true, name: true },
            },
          },
        })
      : [];

    const cropMap = new Map(crops.map((crop) => [crop.id, crop]));

    const items = grouped.map((row) => {
      const crop = cropMap.get(row.cropId);

      return {
        cropId: row.cropId,
        cropName: crop?.name ?? null,
        cropVariety: crop?.variety ?? null,
        unit: crop?.unit ?? null,
        subdivision: crop?.subdivision ?? null,
        totalQuantity: row._sum.quantity ?? 0,
        entriesCount: row._count._all,
      };
    });

    const totalsByUnitMap = new Map<
      string,
      { unit: string; totalQuantity: number; totalEntries: number }
    >();

    for (const item of items) {
      const unit = item.unit ?? 'fara unitate';
      const current = totalsByUnitMap.get(unit);

      if (!current) {
        totalsByUnitMap.set(unit, {
          unit,
          totalQuantity: item.totalQuantity,
          totalEntries: item.entriesCount,
        });
        continue;
      }

      current.totalQuantity += item.totalQuantity;
      current.totalEntries += item.entriesCount;
    }

    const totalEntries = items.reduce(
      (acc, item) => acc + item.entriesCount,
      0,
    );

    const rawEntries = await this.prisma.harvestEntry.findMany({
      where,
      orderBy: { harvestDate: 'desc' },
      select: {
        id: true,
        cropId: true,
        quantity: true,
        harvestDate: true,
        notes: true,
        crop: {
          select: {
            id: true,
            name: true,
            variety: true,
            unit: true,
            subdivision: {
              select: { id: true, name: true },
            },
          },
        },
      },
    });

    return {
      period,
      filters: {
        cropId: query.cropId ?? null,
      },
      totals: {
        totalEntries,
      },
      totalsByUnit: Array.from(totalsByUnitMap.values()),
      items,
      rawEntries,
    };
  }

  async getAnimalsProduction(
    userId: string,
    query: QueryAnimalsProductionReportDto,
  ) {
    const farmId = await this.getOwnerFarmId(userId);
    const period = this.buildPeriod(query.fromDate, query.toDate);

    const where = {
      farmId,
      eventDate: { gte: period.from, lte: period.to },
      ...(query.subdivisionId ? { subdivisionId: query.subdivisionId } : {}),
      ...(query.animalId ? { animalId: query.animalId } : {}),
      ...(query.species
        ? {
            animal: {
              species: query.species,
            },
          }
        : {}),
    };

    const grouped = await this.prisma.animalProduction.groupBy({
      by: ['animalId', 'metricType', 'unit'],
      where,
      _sum: { quantity: true },
      _count: { _all: true },
      orderBy: [
        {
          animalId: 'asc',
        },
        {
          metricType: 'asc',
        },
      ],
    });

    const animalIds = [...new Set(grouped.map((row) => row.animalId))];
    const animals = animalIds.length
      ? await this.prisma.animal.findMany({
          where: { id: { in: animalIds } },
          select: {
            id: true,
            code: true,
            name: true,
            species: true,
            subdivision: {
              select: { id: true, name: true },
            },
          },
        })
      : [];

    const animalMap = new Map(animals.map((animal) => [animal.id, animal]));

    const items = grouped.map((row) => {
      const animal = animalMap.get(row.animalId);

      return {
        animalId: row.animalId,
        animalCode: animal?.code ?? null,
        animalName: animal?.name ?? null,
        species: animal?.species ?? null,
        subdivision: animal?.subdivision ?? null,
        metricType: row.metricType,
        unit: row.unit,
        totalQuantity: row._sum.quantity ?? 0,
        entriesCount: row._count._all,
      };
    });

    const totalsByMetricKey = new Map<
      string,
      { metricType: string; unit: string; totalQuantity: number }
    >();

    for (const item of items) {
      const key = `${item.metricType}::${item.unit}`;
      const current = totalsByMetricKey.get(key);

      if (!current) {
        totalsByMetricKey.set(key, {
          metricType: item.metricType,
          unit: item.unit,
          totalQuantity: item.totalQuantity,
        });
        continue;
      }

      current.totalQuantity += item.totalQuantity;
    }

    const rawEntries = await this.prisma.animalProduction.findMany({
      where,
      orderBy: { eventDate: 'desc' },
      select: {
        id: true,
        animalId: true,
        metricType: true,
        quantity: true,
        unit: true,
        eventDate: true,
        notes: true,
        animal: {
          select: {
            id: true,
            code: true,
            name: true,
            species: true,
            subdivision: {
              select: { id: true, name: true },
            },
          },
        },
      },
    });

    return {
      period,
      filters: {
        species: query.species ?? null,
        subdivisionId: query.subdivisionId ?? null,
        animalId: query.animalId ?? null,
      },
      totalsByMetric: Array.from(totalsByMetricKey.values()),
      items,
      rawEntries,
    };
  }

  async getResourcesConsumption(
    userId: string,
    query: QueryResourcesConsumptionReportDto,
  ) {
    const farmId = await this.getOwnerFarmId(userId);
    const period = this.buildPeriod(query.fromDate, query.toDate);

    const where = {
      createdAt: { gte: period.from, lte: period.to },
      resource: {
        farmId,
        ...(query.resourceId ? { id: query.resourceId } : {}),
      },
      ...(query.movementType ? { type: query.movementType } : {}),
    };

    const grouped = await this.prisma.resourceStockMovement.groupBy({
      by: ['resourceId', 'type'],
      where,
      _sum: { quantity: true },
      _count: { _all: true },
      orderBy: {
        _sum: {
          quantity: 'desc',
        },
      },
    });

    const resourceIds = grouped.map((row) => row.resourceId);
    const resources = resourceIds.length
      ? await this.prisma.resource.findMany({
          where: { id: { in: resourceIds } },
          select: {
            id: true,
            name: true,
            category: true,
            unit: true,
            subdivision: {
              select: { id: true, name: true },
            },
          },
        })
      : [];

    const resourceMap = new Map(
      resources.map((resource) => [resource.id, resource]),
    );

    const items = grouped.map((row) => {
      const resource = resourceMap.get(row.resourceId);

      return {
        resourceId: row.resourceId,
        resourceName: resource?.name ?? null,
        category: resource?.category ?? null,
        unit: resource?.unit ?? null,
        subdivision: resource?.subdivision ?? null,
        movementType: row.type,
        totalQuantity: row._sum.quantity ?? 0,
        entriesCount: row._count._all,
      };
    });

    const totalsByType = Object.values(ResourceMovementType).map((type) => {
      const typeItems = items.filter((item) => item.movementType === type);

      const totalsByUnitMap = new Map<
        string,
        { unit: string; totalQuantity: number; totalEntries: number }
      >();

      for (const item of typeItems) {
        const unit = item.unit ?? 'fără unitate';
        const current = totalsByUnitMap.get(unit);

        if (!current) {
          totalsByUnitMap.set(unit, {
            unit,
            totalQuantity: item.totalQuantity,
            totalEntries: item.entriesCount,
          });
          continue;
        }

        current.totalQuantity += item.totalQuantity;
        current.totalEntries += item.entriesCount;
      }

      return {
        type,
        totalEntries: typeItems.reduce(
          (acc, item) => acc + item.entriesCount,
          0,
        ),
        totalsByUnit: Array.from(totalsByUnitMap.values()),
      };
    });

    const totalEntries = items.reduce(
      (acc, item) => acc + item.entriesCount,
      0,
    );

    const totalsByUnitMap = new Map<
      string,
      { unit: string; totalQuantity: number; totalEntries: number }
    >();

    for (const item of items) {
      const unit = item.unit ?? 'fără unitate';
      const current = totalsByUnitMap.get(unit);

      if (!current) {
        totalsByUnitMap.set(unit, {
          unit,
          totalQuantity: item.totalQuantity,
          totalEntries: item.entriesCount,
        });
        continue;
      }

      current.totalQuantity += item.totalQuantity;
      current.totalEntries += item.entriesCount;
    }

    const rawEntries = await this.prisma.resourceStockMovement.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        resourceId: true,
        type: true,
        quantity: true,
        createdAt: true,
        reason: true,
        notes: true,
        resource: {
          select: {
            id: true,
            name: true,
            category: true,
            unit: true,
            subdivision: {
              select: { id: true, name: true },
            },
          },
        },
      },
    });

    return {
      period,
      filters: {
        resourceId: query.resourceId ?? null,
        movementType: query.movementType ?? null,
      },
      totals: {
        totalEntries,
      },
      totalsByUnit: Array.from(totalsByUnitMap.values()),
      totalsByType,
      items,
      rawEntries,
    };
  }

  private async getOwnerFarmId(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        role: true,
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

    if (user.role !== Role.OWNER) {
      throw new ForbiddenException(
        'Doar proprietarul poate accesa rapoartele.',
      );
    }

    if (!user.farmOwned?.id) {
      throw new NotFoundException(
        'Proprietarul nu este asociat cu nicio fermă.',
      );
    }

    return user.farmOwned.id;
  }

  private buildPeriod(fromDate: string, toDate: string) {
    const from = new Date(fromDate);
    const to = new Date(toDate);

    if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime())) {
      throw new BadRequestException('Perioada transmisă este invalidă.');
    }

    if (from > to) {
      throw new BadRequestException(
        'Data de început nu poate fi mai mare decât data de sfârșit.',
      );
    }

    const fromDay = new Date(from);
    fromDay.setHours(0, 0, 0, 0);

    const toDay = new Date(to);
    toDay.setHours(23, 59, 59, 999);

    return {
      from: fromDay,
      to: toDay,
    };
  }
}
