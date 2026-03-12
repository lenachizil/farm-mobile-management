import { IsEnum, IsOptional } from 'class-validator';
import { AnimalLogType } from '@prisma/client';

export class QueryAnimalLogsDto {
  @IsOptional()
  @IsEnum(AnimalLogType)
  type?: AnimalLogType;
}