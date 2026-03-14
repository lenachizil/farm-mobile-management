import {
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Min,
} from 'class-validator';
import { ResourceCategory } from '@prisma/client';

export class CreateResourceDto {
  @IsString()
  name: string;

  @IsEnum(ResourceCategory)
  category: ResourceCategory;

  @IsString()
  unit: string;

  @IsNumber()
  @Min(0)
  currentStock: number;

  @IsNumber()
  @Min(0)
  minimumStock: number;

  @IsOptional()
  @IsUUID()
  subdivisionId?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}
