import { Body, Controller, Post, Req, UseGuards } from '@nestjs/common';
import { Request } from 'express';
import { Role } from '@prisma/client';

import { UsersService } from './users.service';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../common/roles/roles.guard';
import { Roles } from '../common/roles/roles.decorator';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.OWNER)
  @Post('employees')
  async createEmployee(
    @Req() req: Request & { user: { userId: string; role: Role } },
    @Body() dto: CreateEmployeeDto,
  ) {
    const employee = await this.usersService.createEmployeeForOwnerFarm({
      ownerId: req.user.userId,
      email: dto.email,
      initialPassword: dto.initialPassword,
      firstName: dto.firstName,
      lastName: dto.lastName,
      phoneNumber: dto.phoneNumber,
      birthDate: new Date(dto.birthDate),
      subdivisionId: dto.subdivisionId,
    });

    return {
      id: employee.id,
      email: employee.email,
      role: employee.role,
      firstName: employee.firstName,
      lastName: employee.lastName,
      phoneNumber: employee.phoneNumber,
      mustChangePassword: employee.mustChangePassword,
      isActive: employee.isActive,
      farmId: employee.farmId,
      subdivisionId: employee.subdivisionId,
      createdAt: employee.createdAt,
    };
  }
}