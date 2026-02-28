import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Role, User } from '@prisma/client';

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

  private createWithRole(
    role: Role,
    data: CreateUserData,
    mustChangePassword: boolean,
  ) {
    return this.prisma.user.create({
      data: {
        ...data,
        role,
        mustChangePassword,
        isActive: true,
      },
    });
  }

  createOwner(data: CreateUserData): Promise<User> {
    return this.createWithRole(Role.OWNER, data, false);
  }

  createEmployee(data: CreateUserData): Promise<User> {
    return this.createWithRole(Role.EMPLOYEE, data, true);
  }

  findByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { email } });
  }

  findById(id: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { id } });
  }

  findByPhone(phoneNumber: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { phoneNumber } });
  }

  updatePassword(id: string, passwordHash: string): Promise<User> {
    return this.prisma.user.update({
      where: { id },
      data: { passwordHash, mustChangePassword: false },
    });
  }
}
