import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsNumber,
  IsOptional,
  IsUUID,
} from 'class-validator';
import { CropStatus } from '@prisma/client';

export class QueryCropsDto {
  @IsOptional()
  @IsUUID()
  subdivisionId?: string;

  @IsOptional()
  @IsEnum(CropStatus)
  status?: CropStatus;

  @IsOptional()
  @Transform(({ value }) => Number(value))
  @IsNumber()
  seasonYear?: number;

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
  isActive?: boolean;
}
