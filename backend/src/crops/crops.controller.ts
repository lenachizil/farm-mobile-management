import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Role } from '@prisma/client';

import { CropsService } from './crops.service';
import { CreateCropDto } from './dto/create-crop.dto';
import { UpdateCropDto } from './dto/update-crop.dto';
import { QueryCropsDto } from './dto/query-crops.dto';
import { CreateCropLogDto } from './dto/create-crop-log.dto';
import { UpdateCropLogDto } from './dto/update-crop-log.dto';
import { QueryCropLogsDto } from './dto/query-crop-logs.dto';
import { CreateHarvestEntryDto } from './dto/create-harvest-entry.dto';
import { UpdateHarvestEntryDto } from './dto/update-harvest-entry.dto';
import { QueryHarvestEntriesDto } from './dto/query-harvest-entries.dto';

import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../common/roles/roles.guard';
import { Roles } from '../common/roles/roles.decorator';
import type { RequestWithUser } from '../common/types/request-with-user.type';

@UseGuards(JwtAuthGuard)
@Controller('crops')
export class CropsController {
  constructor(private readonly cropsService: CropsService) {}

  @Post()
  create(@Req() req: RequestWithUser, @Body() dto: CreateCropDto) {
    return this.cropsService.create(req.user.userId, dto);
  }

  @Get()
  findAll(@Req() req: RequestWithUser, @Query() query: QueryCropsDto) {
    return this.cropsService.findAllForUser(req.user.userId, query);
  }

  @Get('logs/:logId')
  findOneLog(@Req() req: RequestWithUser, @Param('logId') logId: string) {
    return this.cropsService.findOneLog(req.user.userId, logId);
  }

  @Patch('logs/:logId')
  updateLog(
    @Req() req: RequestWithUser,
    @Param('logId') logId: string,
    @Body() dto: UpdateCropLogDto,
  ) {
    return this.cropsService.updateLog(req.user.userId, logId, dto);
  }

  @UseGuards(RolesGuard)
  @Roles(Role.OWNER)
  @Delete('logs/:logId')
  removeLog(@Req() req: RequestWithUser, @Param('logId') logId: string) {
    return this.cropsService.removeLog(req.user.userId, logId);
  }

  @Get('harvest-entries/:entryId')
  findOneHarvestEntry(
    @Req() req: RequestWithUser,
    @Param('entryId') entryId: string,
  ) {
    return this.cropsService.findOneHarvestEntry(req.user.userId, entryId);
  }

  @Patch('harvest-entries/:entryId')
  updateHarvestEntry(
    @Req() req: RequestWithUser,
    @Param('entryId') entryId: string,
    @Body() dto: UpdateHarvestEntryDto,
  ) {
    return this.cropsService.updateHarvestEntry(req.user.userId, entryId, dto);
  }

  @UseGuards(RolesGuard)
  @Roles(Role.OWNER)
  @Delete('harvest-entries/:entryId')
  removeHarvestEntry(
    @Req() req: RequestWithUser,
    @Param('entryId') entryId: string,
  ) {
    return this.cropsService.removeHarvestEntry(req.user.userId, entryId);
  }

  @Post(':cropId/logs')
  createLog(
    @Req() req: RequestWithUser,
    @Param('cropId') cropId: string,
    @Body() dto: CreateCropLogDto,
  ) {
    return this.cropsService.createLog(req.user.userId, cropId, dto);
  }

  @Get(':cropId/logs')
  findLogs(
    @Req() req: RequestWithUser,
    @Param('cropId') cropId: string,
    @Query() query: QueryCropLogsDto,
  ) {
    return this.cropsService.findLogs(req.user.userId, cropId, query);
  }

  @Post(':cropId/harvest-entries')
  createHarvestEntry(
    @Req() req: RequestWithUser,
    @Param('cropId') cropId: string,
    @Body() dto: CreateHarvestEntryDto,
  ) {
    return this.cropsService.createHarvestEntry(req.user.userId, cropId, dto);
  }

  @Get(':cropId/harvest-entries')
  findHarvestEntries(
    @Req() req: RequestWithUser,
    @Param('cropId') cropId: string,
    @Query() query: QueryHarvestEntriesDto,
  ) {
    return this.cropsService.findHarvestEntries(req.user.userId, cropId, query);
  }

  @Get(':id')
  findOne(@Req() req: RequestWithUser, @Param('id') id: string) {
    return this.cropsService.findOneForUser(req.user.userId, id);
  }

  @Patch(':id')
  update(
    @Req() req: RequestWithUser,
    @Param('id') id: string,
    @Body() dto: UpdateCropDto,
  ) {
    return this.cropsService.update(req.user.userId, id, dto);
  }

  @UseGuards(RolesGuard)
  @Roles(Role.OWNER)
  @Patch(':id/archive')
  archive(@Req() req: RequestWithUser, @Param('id') id: string) {
    return this.cropsService.archive(req.user.userId, id);
  }
}
