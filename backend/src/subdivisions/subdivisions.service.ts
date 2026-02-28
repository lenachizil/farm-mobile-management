import {
  ConflictException,
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSubdivisionDto } from './dto/create-subdivision.dto';
import { UpdateSubdivisionDto } from './dto/update-subdivision.dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class SubdivisionsService {
  constructor(private readonly prisma: PrismaService) {}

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
        },
      });
    } catch (e: unknown) {
      if (
        e instanceof Prisma.PrismaClientKnownRequestError &&
        e.code === 'P2002'
      ) {
        throw new ConflictException(
          'Subdivision name already exists in this farm',
        );
      }
      throw e;
    }
  }

  async listForMyFarm(ownerId: string) {
    const farm = await this.prisma.farm.findUnique({
      where: { ownerId },
      select: { id: true },
    });

    if (!farm) throw new NotFoundException('Farm not found');

    return this.prisma.subdivision.findMany({
      where: { farmId: farm.id },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateMySubdivision(
    ownerId: string,
    subdivisionId: string,
    dto: UpdateSubdivisionDto,
  ) {
    const subdivision = await this.prisma.subdivision.findUnique({
      where: { id: subdivisionId },
      select: {
        id: true,
        farm: {
          select: { ownerId: true },
        },
      },
    });

    if (!subdivision || subdivision.farm.ownerId !== ownerId) {
      throw new NotFoundException('Subdivision not found');
    }

    try {
      return await this.prisma.subdivision.update({
        where: { id: subdivisionId },
        data: dto,
      });
    } catch (e: unknown) {
      if (
        e instanceof Prisma.PrismaClientKnownRequestError &&
        e.code === 'P2002'
      ) {
        throw new ConflictException(
          'Subdivision name already exists in this farm',
        );
      }
      throw e;
    }
  }
}
