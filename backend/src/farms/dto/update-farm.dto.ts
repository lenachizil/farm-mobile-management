import { IsNumber, IsOptional, IsString } from 'class-validator';

export class UpdateFarmDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsNumber()
  areaHa?: number;

  @IsOptional()
  @IsString()
  description?: string;
}