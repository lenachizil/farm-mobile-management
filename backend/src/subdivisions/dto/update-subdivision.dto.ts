import { IsBoolean, IsEnum, IsOptional, IsString } from 'class-validator';
import { SubdivisionType } from '@prisma/client';

export class UpdateSubdivisionDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsEnum(SubdivisionType)
  type?: SubdivisionType;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
