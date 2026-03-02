import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateFarmDto } from './dto/create-farm.dto';
import { UpdateFarmDto } from './dto/update-farm.dto';

@Injectable()
export class FarmsService {
    constructor(private readonly prisma: PrismaService) { }

    async createFarm(ownerId: string, dto: CreateFarmDto) {
        const existing = await this.prisma.farm.findUnique({
            where: { ownerId },
        });

        if (existing) {
            throw new ConflictException('Owner already has a farm');
        }

        return this.prisma.farm.create({
            data: {
                ownerId,
                name: dto.name,
                address: dto.address,
                areaHa: dto.areaHa,
                description: dto.description,
            },
        });
    }

    async getMyFarm(ownerId: string) {
        const farm = await this.prisma.farm.findUnique({
            where: { ownerId },
            include: {
                subdivisions: {
                    where: { isActive: true },
                    orderBy: { createdAt: 'desc' },
                },
            },
        });

        if (!farm) throw new NotFoundException('Farm not found');
        return farm;
    }

    async updateMyFarm(ownerId: string, dto: UpdateFarmDto) {
        const farm = await this.prisma.farm.findUnique({
            where: { ownerId },
        });

        if (!farm) {
            throw new NotFoundException('Farm not found');
        }

        return this.prisma.farm.update({
            where: { id: farm.id },
            data: dto,
        });
    }
}