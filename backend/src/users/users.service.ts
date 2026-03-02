import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Role, User } from '@prisma/client';
import { UpdateMeDto } from './dto/update-me.dto';
import { throwIfPrismaUniqueError } from '../common/prisma-unique.util';
import { hashPassword } from '../common/password.util';

type CreateUserData = {
  email: string;
  passwordHash: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  birthDate: Date;
};

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  private createWithRole(role: Role, data: CreateUserData, mustChangePassword: boolean): Promise<User> {
    return this.prisma.user.create({
      data: { ...data, role, mustChangePassword, isActive: true },
    });
  }

  createOwner(data: CreateUserData): Promise<User> {
    return this.createWithRole(Role.OWNER, data, false);
  }

  findByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { email } });
  }

  findByPhone(phoneNumber: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { phoneNumber } });
  }

  findById(id: string) {
    return this.prisma.user.findUnique({ where: { id } });
  }

  updatePassword(id: string, passwordHashValue: string): Promise<User> {
    return this.prisma.user.update({
      where: { id },
      data: { passwordHash: passwordHashValue, mustChangePassword: false },
    });
  }

  hashPassword(password: string): Promise<string> {
    return hashPassword(password);
  }

  async getMe(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        role: true,
        mustChangePassword: true,
        isActive: true,
        firstName: true,
        lastName: true,
        phoneNumber: true,
        birthDate: true,
        farmId: true,
        subdivisionId: true,
        createdAt: true,
        updatedAt: true,
        subdivision: { select: { id: true, name: true, type: true, isActive: true } },
        farmOwned: { select: { id: true, name: true } },
      },
    });

    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async updateMe(userId: string, dto: UpdateMeDto) {
    if (dto.firstName === undefined && dto.lastName === undefined && dto.phoneNumber === undefined) {
      throw new BadRequestException('At least one field must be provided');
    }

    try {
      return await this.prisma.user.update({
        where: { id: userId },
        data: {
          ...(dto.firstName !== undefined && { firstName: dto.firstName }),
          ...(dto.lastName !== undefined && { lastName: dto.lastName }),
          ...(dto.phoneNumber !== undefined && { phoneNumber: dto.phoneNumber }),
        },
        select: {
          id: true,
          email: true,
          role: true,
          mustChangePassword: true,
          isActive: true,
          firstName: true,
          lastName: true,
          phoneNumber: true,
          birthDate: true,
          farmId: true,
          subdivisionId: true,
          createdAt: true,
          updatedAt: true,
        },
      });
    } catch (e: unknown) {
      throwIfPrismaUniqueError(e);
      throw e;
    }
  }
}