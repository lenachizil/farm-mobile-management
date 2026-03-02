import { IsBoolean, IsOptional, IsString } from 'class-validator';
import { UUID } from 'crypto';

export class UpdateEmployeeDto {
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @IsString()
  subdivisionId?: string;
}
