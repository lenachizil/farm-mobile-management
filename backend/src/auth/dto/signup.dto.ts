import {
  IsEmail,
  IsString,
  MinLength,
  IsDateString,
  Matches,
} from 'class-validator';

export class SignupDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(8, { message: 'Password must be at least 8 characters' })
  password: string;

  @IsString()
  @MinLength(2)
  firstName: string;

  @IsString()
  @MinLength(2)
  lastName: string;

  @IsString()
  @Matches(/^[0-9]{8}$/, { message: 'Phone number must be 8 digits' })
  phoneNumber: string;

  @IsDateString()
  birthDate: string;
}