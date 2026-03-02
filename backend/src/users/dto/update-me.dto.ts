import { IsOptional, IsString, Matches } from 'class-validator';

export class UpdateMeDto {
  @IsOptional()
  @IsString()
  firstName?: string;

  @IsOptional()
  @IsString()
  lastName?: string;

  @IsOptional()
  @IsString()
  @Matches(/^[0-9]{8}$/, { message: 'Phone number must be 8 digits' })
  phoneNumber?: string;
}
