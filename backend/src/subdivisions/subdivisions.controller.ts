import {
  Body,
  Controller,
  Post,
  Get,
  Patch,
  Req,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { Role } from '@prisma/client';

import { SubdivisionsService } from './subdivisions.service';
import { CreateSubdivisionDto } from './dto/create-subdivision.dto';
import { UpdateSubdivisionDto } from './dto/update-subdivision.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../common/roles/roles.guard';
import { Roles } from '../common/roles/roles.decorator';
import type { RequestWithUser } from '../common/types/request-with-user.type';

@Controller('farms/me/subdivisions')
@UseGuards(JwtAuthGuard)
export class SubdivisionsController {
  constructor(private readonly subdivisionsService: SubdivisionsService) {}

  @Get('available')
  getAvailableSubdivisions(
    @Req() req: RequestWithUser,
    @Query('activeOnly') activeOnly?: string,
  ) {
    return this.subdivisionsService.listAvailableForUser(
      req.user.userId,
      activeOnly === 'true',
    );
  }

  @UseGuards(RolesGuard)
  @Roles(Role.OWNER)
  @Post()
  createForMyFarm(
    @Req() req: RequestWithUser,
    @Body() dto: CreateSubdivisionDto,
  ) {
    return this.subdivisionsService.createForMyFarm(req.user.userId, dto);
  }

  @UseGuards(RolesGuard)
  @Roles(Role.OWNER)
  @Get()
  getMySubdivisions(
    @Req() req: RequestWithUser,
    @Query('activeOnly') activeOnly?: string,
  ) {
    return this.subdivisionsService.listForMyFarm(
      req.user.userId,
      activeOnly === 'true',
    );
  }

  @UseGuards(RolesGuard)
  @Roles(Role.OWNER)
  @Get(':id')
  getMySubdivisionById(@Req() req: RequestWithUser, @Param('id') id: string) {
    return this.subdivisionsService.getMySubdivisionById(req.user.userId, id);
  }

  @UseGuards(RolesGuard)
  @Roles(Role.OWNER)
  @Patch(':id')
  updateSubdivision(
    @Req() req: RequestWithUser,
    @Param('id') id: string,
    @Body() dto: UpdateSubdivisionDto,
  ) {
    return this.subdivisionsService.updateMySubdivision(
      req.user.userId,
      id,
      dto,
    );
  }
}