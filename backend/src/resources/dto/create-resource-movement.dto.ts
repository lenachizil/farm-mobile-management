import {
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Min,
} from 'class-validator';
import { ResourceMovementType } from '@prisma/client';

export class CreateResourceMovementDto {
  @IsEnum(ResourceMovementType)
  type: ResourceMovementType;

  @IsNumber()
  @Min(0.0001)
  quantity: number;

  @IsOptional()
  @IsUUID()
  subdivisionId?: string;

  @IsOptional()
  @IsString()
  reason?: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsUUID()
  clientOperationId?: string;
}
