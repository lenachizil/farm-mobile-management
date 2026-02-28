import { IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateFarmDto {
  @IsString()
  name: string;

  @IsString()
  address: string;

  @IsOptional()
  @IsNumber()
  areaHa?: number;

  @IsOptional()
  @IsString()
  description?: string;
}