import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma, Role, User } from '@prisma/client';
import * as bcrypt from 'bcrypt';

type CreateUserData = {
  email: string;
  passwordHash: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  birthDate: Date;
};

type CreateEmployeeForOwnerDto = {
  ownerId: string;
  email: string;
  initialPassword: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  birthDate: Date;
  subdivisionId: string;
};

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  private createWithRole(
    role: Role,
    data: CreateUserData,
    mustChangePassword: boolean,
  ): Promise<User> {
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

  async createEmployeeForOwnerFarm(
    data: CreateEmployeeForOwnerDto,
  ): Promise<User> {
    const subdivision = await this.prisma.subdivision.findFirst({
      where: {
        id: data.subdivisionId,
        farm: { ownerId: data.ownerId },
        isActive: true,
      },
      select: { id: true, farmId: true },
    });

    if (!subdivision) {
      throw new BadRequestException(
        'Subdivision not found or does not belong to your farm',
      );
    }

    const passwordHash = await bcrypt.hash(data.initialPassword, 10);

    try {
      return await this.prisma.user.create({
        data: {
          email: data.email,
          passwordHash,
          role: Role.EMPLOYEE,
          mustChangePassword: true,
          isActive: true,
          firstName: data.firstName,
          lastName: data.lastName,
          phoneNumber: data.phoneNumber,
          birthDate: data.birthDate,
          farmId: subdivision.farmId,
          subdivisionId: data.subdivisionId,
        },
      });
    } catch (e: unknown) {
      if (
        e instanceof Prisma.PrismaClientKnownRequestError &&
        e.code === 'P2002'
      ) {
        const field = (e.meta?.target as string[])?.[0];
        if (field === 'email') {
          throw new ConflictException('Email already exists');
        }
        if (field === 'phoneNumber') {
          throw new ConflictException('Phone number already exists');
        }
        throw new ConflictException('Unique constraint violation');
      }
      throw e;
    }
  }
}
