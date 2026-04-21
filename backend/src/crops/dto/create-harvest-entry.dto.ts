import {
  IsDateString,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';

export class CreateHarvestEntryDto {
  @IsNumber()
  @IsPositive()
  quantity: number;

  @IsDateString()
  harvestDate: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  qualityGrade?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  notes?: string;

  @IsOptional()
  @IsUUID()
  clientOperationId?: string;
}
