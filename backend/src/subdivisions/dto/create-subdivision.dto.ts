import { IsEnum, IsString } from 'class-validator';
import { SubdivisionType } from '@prisma/client';

export class CreateSubdivisionDto {
  @IsString()
  name: string;

  @IsEnum(SubdivisionType)
  type: SubdivisionType;
}
