import { IsEmail, IsISO8601, IsString, MinLength } from 'class-validator';

export class CreateEmployeeDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(6)
  initialPassword: string;

  @IsString()
  firstName: string;

  @IsString()
  lastName: string;

  @IsString()
  phoneNumber: string;

  @IsISO8601()
  birthDate: string;

  @IsString()
  subdivisionId: string;
}