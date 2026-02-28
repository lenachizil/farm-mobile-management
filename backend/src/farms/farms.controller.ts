import { Body, Controller, Post, Get, Patch, Req, UseGuards } from '@nestjs/common';
import { Request } from 'express';
import { Role } from '@prisma/client';

import { FarmsService } from './farms.service';
import { CreateFarmDto } from './dto/create-farm.dto';
import { UpdateFarmDto } from './dto/update-farm.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../common/roles/roles.guard';
import { Roles } from '../common/roles/roles.decorator';

@Controller('farms')
export class FarmsController {
    constructor(private readonly farmsService: FarmsService) { }

    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(Role.OWNER)
    @Post()
    createFarm(
        @Req() req: Request & { user: { userId: string; role: Role } },
        @Body() dto: CreateFarmDto,
    ) {
        return this.farmsService.createFarm(req.user.userId, dto);
    }

    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(Role.OWNER)
    @Get('me')
    getMyFarm(@Req() req: Request & { user: { userId: string; role: Role } }) {
        return this.farmsService.getMyFarm(req.user.userId);
    }

    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(Role.OWNER)
    @Patch('me')
    updateMyFarm(
        @Req() req: Request & { user: { userId: string; role: Role } },
        @Body() dto: UpdateFarmDto,
    ) {
        return this.farmsService.updateMyFarm(req.user.userId, dto);
    }
}