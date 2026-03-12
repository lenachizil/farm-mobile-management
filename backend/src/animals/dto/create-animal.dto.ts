import {
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  IsUUID,
  MaxLength,
} from 'class-validator';
import { AnimalSex, AnimalSpecies } from '@prisma/client';

export class CreateAnimalDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  code: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name?: string;

  @IsEnum(AnimalSpecies)
  species: AnimalSpecies;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  breed: string;

  @IsEnum(AnimalSex)
  sex: AnimalSex;

  @IsDateString()
  birthDate: string;

  @IsUUID()
  subdivisionId: string;

  @IsOptional()
  @IsUrl()
  photoUrl?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  notes?: string;
}