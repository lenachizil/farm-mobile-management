import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Role } from '@prisma/client';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';
import { throwIfPrismaUniqueError } from '../common/prisma-unique.util';
import { hashPassword } from '../common/password.util';

@Injectable()
export class EmployeesService {
  constructor(private prisma: PrismaService) {}

  private async validateSubdivisionForOwner(subdivisionId: string, ownerId: string) {
    const subdivision = await this.prisma.subdivision.findFirst({
      where: { id: subdivisionId, isActive: true, farm: { ownerId } },
      select: { id: true, farmId: true },
    });

    if (!subdivision) {
      throw new BadRequestException('Subdivision not found or does not belong to your farm');
    }

    return subdivision;
  }

  private async validateSubdivisionForFarm(subdivisionId: string, farmId: string) {
    const subdivision = await this.prisma.subdivision.findFirst({
      where: { id: subdivisionId, farmId, isActive: true },
      select: { id: true },
    });

    if (!subdivision) throw new BadRequestException('Invalid subdivision');
  }

  private async findEmployeeForOwner(ownerId: string, employeeId: string): Promise<{ id: string; farmId: string }> {
    const employee = await this.prisma.user.findFirst({
      where: { id: employeeId, role: Role.EMPLOYEE, farm: { ownerId } },
      select: { id: true, farmId: true },
    });

    if (!employee) throw new NotFoundException('Employee not found');
    if (!employee.farmId) throw new BadRequestException('Employee is not assigned to a farm');

    return { id: employee.id, farmId: employee.farmId };
  }

  async createEmployeeForOwner(ownerId: string, dto: CreateEmployeeDto) {
    const subdivision = await this.validateSubdivisionForOwner(dto.subdivisionId, ownerId);
    const passwordHash = await hashPassword(dto.initialPassword);

    try {
      return await this.prisma.user.create({
        data: {
          email: dto.email,
          passwordHash,
          role: Role.EMPLOYEE,
          mustChangePassword: true,
          isActive: true,
          firstName: dto.firstName,
          lastName: dto.lastName,
          phoneNumber: dto.phoneNumber,
          birthDate: new Date(dto.birthDate),
          farmId: subdivision.farmId,
          subdivisionId: dto.subdivisionId,
        },
        select: {
          id: true,
          email: true,
          role: true,
          firstName: true,
          lastName: true,
          phoneNumber: true,
          mustChangePassword: true,
          isActive: true,
          farmId: true,
          subdivisionId: true,
          createdAt: true,
        },
      });
    } catch (e: unknown) {
      throwIfPrismaUniqueError(e);
      throw e;
    }
  }

  async listEmployeesForOwner(ownerId: string) {
    return this.prisma.user.findMany({
      where: { role: Role.EMPLOYEE, farm: { ownerId } },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phoneNumber: true,
        birthDate: true,
        isActive: true,
        mustChangePassword: true,
        createdAt: true,
        farmId: true,
        subdivisionId: true,
        subdivision: { select: { id: true, name: true, type: true, isActive: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateEmployeeForOwner(ownerId: string, employeeId: string, dto: UpdateEmployeeDto) {
    if (dto.isActive === undefined && dto.subdivisionId === undefined) {
      throw new BadRequestException('At least one field must be provided');
    }

    const employee = await this.findEmployeeForOwner(ownerId, employeeId);

    if (dto.subdivisionId) {
      await this.validateSubdivisionForFarm(dto.subdivisionId, employee.farmId);
    }

    try {
      return await this.prisma.user.update({
        where: { id: employeeId },
        data: {
          ...(dto.isActive !== undefined && { isActive: dto.isActive }),
          ...(dto.subdivisionId !== undefined && { subdivisionId: dto.subdivisionId }),
        },
        select: {
          id: true,
          email: true,
          role: true,
          firstName: true,
          lastName: true,
          phoneNumber: true,
          mustChangePassword: true,
          isActive: true,
          farmId: true,
          subdivisionId: true,
          createdAt: true,
        },
      });
    } catch (e: unknown) {
      throwIfPrismaUniqueError(e);
      throw e;
    }
  }
}