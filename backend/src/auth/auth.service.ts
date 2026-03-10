import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Role, User } from '@prisma/client';

import { UsersService } from '../users/users.service';
import { SignupDto } from './dto/signup.dto';
import { LoginDto } from './dto/login.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { AuthResponse } from './interfaces/auth-response.interface';
import { hashPassword, comparePasswords } from '../common/password.util';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  private signAccessToken(payload: {
    sub: string;
    role: Role;
  }): Promise<string> {
    return this.jwtService.signAsync(payload);
  }

  private createAuthResponse(user: User, accessToken: string): AuthResponse {
    return {
      accessToken,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        firstName: user.firstName,
        lastName: user.lastName,
        mustChangePassword: user.mustChangePassword,
        isActive: user.isActive,
      },
    };
  }

  async signup(signupDto: SignupDto): Promise<AuthResponse> {
    const existingUser = await this.usersService.findByEmail(signupDto.email);
    if (existingUser) {
      throw new ConflictException('Email already exists');
    }

    const existingPhone = await this.usersService.findByPhone(
      signupDto.phoneNumber,
    );
    if (existingPhone) {
      throw new ConflictException('Phone number already exists');
    }

    const passwordHash = await hashPassword(signupDto.password);

    const user = await this.usersService.createOwner({
      email: signupDto.email,
      passwordHash,
      firstName: signupDto.firstName,
      lastName: signupDto.lastName,
      phoneNumber: signupDto.phoneNumber,
      birthDate: new Date(signupDto.birthDate),
    });

    const accessToken = await this.signAccessToken({
      sub: user.id,
      role: user.role,
    });

    return this.createAuthResponse(user, accessToken);
  }

  async login(loginDto: LoginDto): Promise<AuthResponse> {
    const user = await this.usersService.findByEmail(loginDto.email);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (!user.isActive) {
      throw new ForbiddenException('Account is inactive');
    }

    const isPasswordValid = await comparePasswords(
      loginDto.password,
      user.passwordHash,
    );

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const accessToken = await this.signAccessToken({
      sub: user.id,
      role: user.role,
    });

    return this.createAuthResponse(user, accessToken);
  }

  async changePassword(userId: string, dto: ChangePasswordDto) {
    const user = await this.usersService.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (!user.isActive) {
      throw new ForbiddenException('Account is inactive');
    }

    const isOldPasswordValid = await comparePasswords(
      dto.oldPassword,
      user.passwordHash,
    );

    if (!isOldPasswordValid) {
      throw new UnauthorizedException('Old password is incorrect');
    }

    const newPasswordHash = await hashPassword(dto.newPassword);

    await this.usersService.updatePassword(user.id, newPasswordHash);

    return { message: 'Password changed successfully' };
  }

  async logout(userId: string) {
    const user = await this.usersService.findById(userId);

    if (!user || !user.isActive) {
      throw new UnauthorizedException('Account is inactive or not found');
    }

    return { message: 'Logged out successfully' };
  }
}
