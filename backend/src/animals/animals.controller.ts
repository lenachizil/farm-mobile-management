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

import { AnimalsService } from './animals.service';
import { CreateAnimalDto } from './dto/create-animal.dto';
import { UpdateAnimalDto } from './dto/update-animal.dto';
import { CreateAnimalLogDto } from './dto/create-animal-log.dto';
import { UpdateAnimalLogDto } from './dto/update-animal-log.dto';
import { QueryAnimalLogsDto } from './dto/query-animal-logs.dto';
import { CreateAnimalProductionDto } from './dto/create-animal-production.dto';
import { UpdateAnimalProductionDto } from './dto/update-animal-production.dto';
import { QueryAnimalProductionsDto } from './dto/query-animal-productions.dto';

import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../common/roles/roles.guard';
import { Roles } from '../common/roles/roles.decorator';
import type { RequestWithUser } from '../common/types/request-with-user.type';

@UseGuards(JwtAuthGuard)
@Controller('animals')
export class AnimalsController {
  constructor(private readonly animalsService: AnimalsService) {}

  @Post()
  create(@Req() req: RequestWithUser, @Body() dto: CreateAnimalDto) {
    return this.animalsService.create(req.user.userId, dto);
  }

  @Get()
  findAll(@Req() req: RequestWithUser) {
    return this.animalsService.findAllForUser(req.user.userId);
  }

  @Get('by-qr')
  findOneByQr(@Req() req: RequestWithUser, @Query('value') value: string) {
    return this.animalsService.findOneByQrForUser(req.user.userId, value);
  }

  @Get(':id')
  findOne(@Req() req: RequestWithUser, @Param('id') id: string) {
    return this.animalsService.findOneForUser(req.user.userId, id);
  }

  @Patch(':id')
  update(
    @Req() req: RequestWithUser,
    @Param('id') id: string,
    @Body() dto: UpdateAnimalDto,
  ) {
    return this.animalsService.update(req.user.userId, id, dto);
  }

  @UseGuards(RolesGuard)
  @Roles(Role.OWNER)
  @Patch(':id/archive')
  archive(@Req() req: RequestWithUser, @Param('id') id: string) {
    return this.animalsService.archive(req.user.userId, id);
  }

  @Post(':animalId/logs')
  createLog(
    @Req() req: RequestWithUser,
    @Param('animalId') animalId: string,
    @Body() dto: CreateAnimalLogDto,
  ) {
    return this.animalsService.createLog(req.user.userId, animalId, dto);
  }

  @Get(':animalId/logs')
  findLogs(
    @Req() req: RequestWithUser,
    @Param('animalId') animalId: string,
    @Query() query: QueryAnimalLogsDto,
  ) {
    return this.animalsService.findLogs(req.user.userId, animalId, query);
  }

  @Get('logs/:logId')
  findOneLog(@Req() req: RequestWithUser, @Param('logId') logId: string) {
    return this.animalsService.findOneLog(req.user.userId, logId);
  }

  @Patch('logs/:logId')
  updateLog(
    @Req() req: RequestWithUser,
    @Param('logId') logId: string,
    @Body() dto: UpdateAnimalLogDto,
  ) {
    return this.animalsService.updateLog(req.user.userId, logId, dto);
  }

  @UseGuards(RolesGuard)
  @Roles(Role.OWNER)
  @Delete('logs/:logId')
  removeLog(@Req() req: RequestWithUser, @Param('logId') logId: string) {
    return this.animalsService.removeLog(req.user.userId, logId);
  }

  @Post(':animalId/productions')
  createProduction(
    @Req() req: RequestWithUser,
    @Param('animalId') animalId: string,
    @Body() dto: CreateAnimalProductionDto,
  ) {
    return this.animalsService.createProduction(req.user.userId, animalId, dto);
  }

  @Get(':animalId/productions')
  findProductions(
    @Req() req: RequestWithUser,
    @Param('animalId') animalId: string,
    @Query() query: QueryAnimalProductionsDto,
  ) {
    return this.animalsService.findProductions(req.user.userId, animalId, query);
  }

  @Get('productions/:productionId')
  findOneProduction(
    @Req() req: RequestWithUser,
    @Param('productionId') productionId: string,
  ) {
    return this.animalsService.findOneProduction(req.user.userId, productionId);
  }

  @Patch('productions/:productionId')
  updateProduction(
    @Req() req: RequestWithUser,
    @Param('productionId') productionId: string,
    @Body() dto: UpdateAnimalProductionDto,
  ) {
    return this.animalsService.updateProduction(
      req.user.userId,
      productionId,
      dto,
    );
  }

  @UseGuards(RolesGuard)
  @Roles(Role.OWNER)
  @Delete('productions/:productionId')
  removeProduction(
    @Req() req: RequestWithUser,
    @Param('productionId') productionId: string,
  ) {
    return this.animalsService.removeProduction(req.user.userId, productionId);
  }
}
