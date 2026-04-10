import { Transform } from 'class-transformer';
import { IsBoolean, IsEnum, IsOptional } from 'class-validator';
import { AnimalProductionType } from '@prisma/client';

export class QueryAnimalProductionsDto {
  @IsOptional()
  @IsEnum(AnimalProductionType)
  metricType?: AnimalProductionType;

  @IsOptional()
  @Transform(({ value }) =>
    value === true || value === false
      ? value
      : value === 'true'
        ? true
        : value === 'false'
          ? false
          : value,
  )
  @IsBoolean()
  sortAsc?: boolean;
}
