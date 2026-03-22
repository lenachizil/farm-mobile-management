import {
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Min,
  ValidateIf,
} from 'class-validator';
import { ResourceCategory } from '@prisma/client';

export class UpdateResourceDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsEnum(ResourceCategory)
  category?: ResourceCategory;

  @IsOptional()
  @IsString()
  unit?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  minimumStock?: number;

  @ValidateIf(
    (_, value) => value !== null && value !== undefined && value !== '',
  )
  @IsUUID()
  subdivisionId?: string | null;

  @IsOptional()
  @IsString()
  notes?: string;
}
