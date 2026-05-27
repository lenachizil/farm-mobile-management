import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSubdivisionDto } from './dto/create-subdivision.dto';
import { UpdateSubdivisionDto } from './dto/update-subdivision.dto';
import { throwIfSubdivisionNameUniqueError } from '../common/subdivision-unique.util';

type UserFarmContext = {
  farmId: string;
};

@Injectable()
export class SubdivisionsService {
  constructor(private readonly prisma: PrismaService) {}

  async listAvailableForUser(userId: string, activeOnly?: boolean) {
    const { farmId } = await this.getUserFarmContext(userId);

    return this.prisma.subdivision.findMany({
      where: {
        farmId,
        ...(activeOnly ? { isActive: true } : {}),
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async createForMyFarm(ownerId: string, dto: CreateSubdivisionDto) {
    const farm = await this.prisma.farm.findUnique({
      where: { ownerId },
      select: { id: true },
    });
    if (!farm) throw new NotFoundException('Farm not found');

    try {
      return await this.prisma.subdivision.create({
        data: {
          farmId: farm.id,
          name: dto.name,
          type: dto.type,
          isActive: true,
        },
      });
    } catch (e: unknown) {
      throwIfSubdivisionNameUniqueError(e);
      throw e;
    }
  }

  async listForMyFarm(ownerId: string, activeOnly?: boolean) {
    return this.prisma.subdivision.findMany({
      where: {
        farm: { ownerId },
        ...(activeOnly ? { isActive: true } : {}),
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateMySubdivision(
    ownerId: string,
    subdivisionId: string,
    dto: UpdateSubdivisionDto,
  ) {
    const subdivision = await this.prisma.subdivision.findFirst({
      where: { id: subdivisionId, farm: { ownerId } },
      select: { id: true },
    });

    if (!subdivision) throw new NotFoundException('Subdivision not found');

    try {
      const updated = await this.prisma.subdivision.update({
        where: { id: subdivisionId },
        data: dto,
      });

      if (dto.isActive === false) {
        await this.prisma.user.updateMany({
          where: { subdivisionId, isActive: true },
          data: { isActive: false },
        });
      }

      return updated;
    } catch (e: unknown) {
      throwIfSubdivisionNameUniqueError(e);
      throw e;
    }
  }

  async getMySubdivisionById(ownerId: string, subdivisionId: string) {
    const subdivision = await this.prisma.subdivision.findFirst({
      where: {
        id: subdivisionId,
        farm: { ownerId },
      },
    });

    if (!subdivision) {
      throw new NotFoundException('Subdivision not found');
    }

    return subdivision;
  }

  private async getUserFarmContext(userId: string): Promise<UserFarmContext> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        farmId: true,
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

    const farmId = user.farmOwned?.id ?? user.farmId;

    if (!farmId) {
      throw new NotFoundException('Farm not found for user');
    }

    return { farmId };
  }
}
