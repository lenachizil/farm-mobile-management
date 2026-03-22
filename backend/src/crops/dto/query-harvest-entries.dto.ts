import { Transform } from 'class-transformer';
import { IsBoolean, IsOptional } from 'class-validator';

export class QueryHarvestEntriesDto {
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
