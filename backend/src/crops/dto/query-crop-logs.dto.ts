import { Transform } from 'class-transformer';
import { IsBoolean, IsEnum, IsOptional } from 'class-validator';
import { CropLogType } from '@prisma/client';

export class QueryCropLogsDto {
  @IsOptional()
  @IsEnum(CropLogType)
  type?: CropLogType;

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
