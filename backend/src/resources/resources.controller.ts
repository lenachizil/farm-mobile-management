import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Role } from '@prisma/client';

import { ResourcesService } from './resources.service';
import { CreateResourceDto } from './dto/create-resource.dto';
import { UpdateResourceDto } from './dto/update-resource.dto';
import { CreateResourceMovementDto } from './dto/create-resource-movement.dto';
import { QueryResourcesDto } from './dto/query-resources.dto';
import { QueryResourceMovementsDto } from './dto/query-resource-movements.dto';

import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../common/roles/roles.guard';
import { Roles } from '../common/roles/roles.decorator';
import type { RequestWithUser } from '../common/types/request-with-user.type';

@UseGuards(JwtAuthGuard)
@Controller('resources')
export class ResourcesController {
  constructor(private readonly resourcesService: ResourcesService) {}

  @Post()
  create(@Req() req: RequestWithUser, @Body() dto: CreateResourceDto) {
    return this.resourcesService.create(req.user.userId, dto);
  }

  @Get()
  findAll(@Req() req: RequestWithUser, @Query() query: QueryResourcesDto) {
    return this.resourcesService.findAllForUser(req.user.userId, query);
  }

  @Get(':id')
  findOne(@Req() req: RequestWithUser, @Param('id') id: string) {
    return this.resourcesService.findOneForUser(req.user.userId, id);
  }

  @Patch(':id')
  update(
    @Req() req: RequestWithUser,
    @Param('id') id: string,
    @Body() dto: UpdateResourceDto,
  ) {
    return this.resourcesService.update(req.user.userId, id, dto);
  }

  @UseGuards(RolesGuard)
  @Roles(Role.OWNER)
  @Patch(':id/archive')
  archive(@Req() req: RequestWithUser, @Param('id') id: string) {
    return this.resourcesService.archive(req.user.userId, id);
  }

  @Post(':resourceId/movements')
  createMovement(
    @Req() req: RequestWithUser,
    @Param('resourceId') resourceId: string,
    @Body() dto: CreateResourceMovementDto,
  ) {
    return this.resourcesService.createMovement(
      req.user.userId,
      resourceId,
      dto,
    );
  }

  @Get(':resourceId/movements')
  findMovements(
    @Req() req: RequestWithUser,
    @Param('resourceId') resourceId: string,
    @Query() query: QueryResourceMovementsDto,
  ) {
    return this.resourcesService.findMovements(
      req.user.userId,
      resourceId,
      query,
    );
  }

  @Get('movements/:movementId')
  findOneMovement(
    @Req() req: RequestWithUser,
    @Param('movementId') movementId: string,
  ) {
    return this.resourcesService.findOneMovement(req.user.userId, movementId);
  }
}
