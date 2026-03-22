import {
  IsDateString,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  IsUUID,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateCropDto {
  @IsUUID()
  subdivisionId: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  variety?: string;

  @IsNumber()
  @Min(2000)
  seasonYear: number;

  @IsDateString()
  plantedAt: string;

  @IsOptional()
  @IsDateString()
  expectedHarvestStart?: string;

  @IsOptional()
  @IsDateString()
  expectedHarvestEnd?: string;

  @IsOptional()
  @IsDateString()
  actualHarvestEnd?: string;

  @IsNumber()
  @IsPositive()
  area: number;

  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  areaUnit: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  unit: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  notes?: string;
}
