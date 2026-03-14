import { IsEnum, IsOptional } from 'class-validator';
import { ResourceMovementType } from '@prisma/client';

export class QueryResourceMovementsDto {
  @IsOptional()
  @IsEnum(ResourceMovementType)
  type?: ResourceMovementType;
}
