import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { PrismaModule } from '../prisma/prisma.module';
import { UsersController } from './users.controller';
import { EmployeeController } from './employee.controller';
import { EmployeesService } from './employees.service';

@Module({
  imports: [PrismaModule],
  controllers: [UsersController, EmployeeController],
  providers: [UsersService, EmployeesService],
  exports: [UsersService],
})
export class UsersModule {}
