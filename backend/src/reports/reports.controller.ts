import { Controller, Get, Query, Req, UseGuards } from '@nestjs/common';
import { Role } from '@prisma/client';

import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../common/roles/roles.decorator';
import { RolesGuard } from '../common/roles/roles.guard';
import type { RequestWithUser } from '../common/types/request-with-user.type';

import {
  QueryAnimalsProductionReportDto,
  QueryCropsProductionReportDto,
  QueryResourcesConsumptionReportDto,
} from './dto';
import { ReportsService } from './reports.service';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.OWNER)
@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('crops-production')
  getCropsProduction(
    @Req() req: RequestWithUser,
    @Query() query: QueryCropsProductionReportDto,
  ) {
    return this.reportsService.getCropsProduction(req.user.userId, query);
  }

  @Get('animals-production')
  getAnimalsProduction(
    @Req() req: RequestWithUser,
    @Query() query: QueryAnimalsProductionReportDto,
  ) {
    return this.reportsService.getAnimalsProduction(req.user.userId, query);
  }

  @Get('resources-consumption')
  getResourcesConsumption(
    @Req() req: RequestWithUser,
    @Query() query: QueryResourcesConsumptionReportDto,
  ) {
    return this.reportsService.getResourcesConsumption(req.user.userId, query);
  }
}
