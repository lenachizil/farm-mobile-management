import { IsDateString, IsOptional, IsUUID } from 'class-validator';

export class QueryCropsProductionReportDto {
  @IsDateString()
  fromDate!: string;

  @IsDateString()
  toDate!: string;

  @IsOptional()
  @IsUUID()
  cropId?: string;
}
