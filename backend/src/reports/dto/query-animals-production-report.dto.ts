import { AnimalSpecies } from '@prisma/client';
import { IsDateString, IsEnum, IsOptional, IsUUID } from 'class-validator';

export class QueryAnimalsProductionReportDto {
  @IsDateString()
  fromDate!: string;

  @IsDateString()
  toDate!: string;

  @IsOptional()
  @IsEnum(AnimalSpecies)
  species?: AnimalSpecies;

  @IsOptional()
  @IsUUID()
  subdivisionId?: string;

  @IsOptional()
  @IsUUID()
  animalId?: string;
}
