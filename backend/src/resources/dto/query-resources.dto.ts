import { IsBooleanString, IsEnum, IsOptional, IsUUID } from 'class-validator';
import { ResourceCategory } from '@prisma/client';

export class QueryResourcesDto {
  @IsOptional()
  @IsEnum(ResourceCategory)
  category?: ResourceCategory;

  @IsOptional()
  @IsBooleanString()
  isActive?: string;

  @IsOptional()
  @IsUUID()
  subdivisionId?: string;

  @IsOptional()
  @IsBooleanString()
  lowStockOnly?: string;
}
