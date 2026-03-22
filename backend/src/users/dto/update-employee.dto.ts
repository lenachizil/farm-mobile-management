import { IsBoolean, IsOptional, IsUUID } from 'class-validator';

export class UpdateEmployeeDto {
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @IsUUID()
  subdivisionId?: string;
}
