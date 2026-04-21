import {
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';
import { Type } from 'class-transformer';
import { AnimalProductionType } from '@prisma/client';

export class CreateAnimalProductionDto {
  @IsEnum(AnimalProductionType)
  metricType!: AnimalProductionType;

  @Type(() => Number)
  @IsNumber()
  @IsPositive()
  quantity!: number;

  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  unit!: string;

  @IsDateString()
  eventDate!: string;

  @IsOptional()
  @IsUUID()
  subdivisionId?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  notes?: string;

  @IsOptional()
  @IsUUID()
  clientOperationId?: string;
}
