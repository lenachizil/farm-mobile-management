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
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.OWNER)
export class SubdivisionsController {
  constructor(private readonly subdivisionsService: SubdivisionsService) {}

  @Post()
  createForMyFarm(
    @Req() req: RequestWithUser,
    @Body() dto: CreateSubdivisionDto,
  ) {
    return this.subdivisionsService.createForMyFarm(req.user.userId, dto);
  }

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

  @Get(':id')
  getMySubdivisionById(
    @Req() req: RequestWithUser,
    @Param('id') id: string,
  ) {
    return this.subdivisionsService.getMySubdivisionById(
      req.user.userId,
      id,
    );
  }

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