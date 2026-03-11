import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../common/roles/roles.guard';
import { Roles } from '../common/roles/roles.decorator';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';
import { EmployeesService } from './employees.service';
import type { RequestWithUser } from '../common/types/request-with-user.type';

@Controller('users/employees')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.OWNER)
export class EmployeeController {
  constructor(private readonly employeesService: EmployeesService) {}

  @Post()
  createEmployee(@Req() req: RequestWithUser, @Body() dto: CreateEmployeeDto) {
    return this.employeesService.createEmployeeForOwner(req.user.userId, dto);
  }

  @Get()
  listEmployees(@Req() req: RequestWithUser) {
    return this.employeesService.listEmployeesForOwner(req.user.userId);
  }

  @Patch(':id')
  updateEmployee(
    @Req() req: RequestWithUser,
    @Param('id') employeeId: string,
    @Body() dto: UpdateEmployeeDto,
  ) {
    return this.employeesService.updateEmployeeForOwner(
      req.user.userId,
      employeeId,
      dto,
    );
  }

  @Get(':id')
  getEmployeeById(
    @Req() req: RequestWithUser,
    @Param('id') employeeId: string,
  ) {
    return this.employeesService.getEmployeeForOwnerById(
      req.user.userId,
      employeeId,
    );
  }
}
