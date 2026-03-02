import { Body, Controller, Post, Get, Patch, Req, UseGuards } from '@nestjs/common';
import { Role } from '@prisma/client';

import { FarmsService } from './farms.service';
import { CreateFarmDto } from './dto/create-farm.dto';
import { UpdateFarmDto } from './dto/update-farm.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../common/roles/roles.guard';
import { Roles } from '../common/roles/roles.decorator';
import type { RequestWithUser } from '../common/types/request-with-user.type';

@Controller('farms')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.OWNER)
export class FarmsController {
    constructor(private readonly farmsService: FarmsService) { }

    @Post()
    createFarm(
        @Req() req: RequestWithUser,
        @Body() dto: CreateFarmDto,
    ) {
        return this.farmsService.createFarm(req.user.userId, dto);
    }

    @Get('me')
    getMyFarm(@Req() req: RequestWithUser) {
        return this.farmsService.getMyFarm(req.user.userId);
    }

    @Patch('me')
    updateMyFarm(
        @Req() req: RequestWithUser,
        @Body() dto: UpdateFarmDto,
    ) {
        return this.farmsService.updateMyFarm(req.user.userId, dto);
    }
}