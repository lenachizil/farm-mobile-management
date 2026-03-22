import {
  IsDateString,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  IsUUID,
  MaxLength,
  Min,
} from 'class-validator';
import { CropStatus } from '@prisma/client';

import { IsEnum } from 'class-validator';

export class UpdateCropDto {
  @IsOptional()
  @IsUUID()
  subdivisionId?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  name?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  variety?: string;

  @IsOptional()
  @IsNumber()
  @Min(2000)
  seasonYear?: number;

  @IsOptional()
  @IsDateString()
  plantedAt?: string;

  @IsOptional()
  @IsDateString()
  expectedHarvestStart?: string;

  @IsOptional()
  @IsDateString()
  expectedHarvestEnd?: string;

  @IsOptional()
  @IsDateString()
  actualHarvestEnd?: string;

  @IsOptional()
  @IsNumber()
  @IsPositive()
  area?: number;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  areaUnit?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  unit?: string;

  @IsOptional()
  @IsEnum(CropStatus)
  status?: CropStatus;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  notes?: string;
}
