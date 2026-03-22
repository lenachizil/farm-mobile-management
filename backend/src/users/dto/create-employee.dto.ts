import {
  IsEmail,
  IsDateString,
  IsString,
  IsUUID,
  MinLength,
  Matches,
} from 'class-validator';

export class CreateEmployeeDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(8, { message: 'Password must be at least 8 characters' })
  initialPassword: string;

  @IsString()
  firstName: string;

  @IsString()
  lastName: string;

  @IsString()
  @Matches(/^[0-9]{8}$/, { message: 'Phone number must be 8 digits' })
  phoneNumber: string;

  @IsDateString()
  birthDate: string;

  @IsUUID()
  subdivisionId: string;
}
