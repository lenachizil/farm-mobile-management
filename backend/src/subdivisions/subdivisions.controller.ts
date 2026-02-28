import {
  Body,
  Controller,
  Post,
  Get,
  Patch,
  Req,
  Param,
  UseGuards,
} from '@nestjs/common';
import { Request } from 'express';
import { Role } from '@prisma/client';

import { SubdivisionsService } from './subdivisions.service';
import { CreateSubdivisionDto } from './dto/create-subdivision.dto';
import { UpdateSubdivisionDto } from './dto/update-subdivision.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../common/roles/roles.guard';
import { Roles } from '../common/roles/roles.decorator';

@Controller('farms/me/subdivisions')
export class SubdivisionsController {
  constructor(private readonly subdivisionsService: SubdivisionsService) {}

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.OWNER)
  @Post()
  createForMyFarm(
    @Req() req: Request & { user: { userId: string; role: Role } },
    @Body() dto: CreateSubdivisionDto,
  ) {
    return this.subdivisionsService.createForMyFarm(req.user.userId, dto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.OWNER)
  @Get()
  listForMyFarm(
    @Req() req: Request & { user: { userId: string; role: Role } },
  ) {
    return this.subdivisionsService.listForMyFarm(req.user.userId);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.OWNER)
  @Patch(':id')
  updateSubdivision(
    @Req() req: Request & { user: { userId: string; role: Role } },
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
