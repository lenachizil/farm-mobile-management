import { ConflictException } from '@nestjs/common';
import { Prisma } from '@prisma/client';

export function throwIfPrismaUniqueError(e: unknown): never {
  if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
    const field = (e.meta?.target as string[] | undefined)?.[0];
    if (field === 'email') throw new ConflictException('Email already exists');
    if (field === 'phoneNumber')
      throw new ConflictException('Phone number already exists');
    throw new ConflictException('Unique constraint violation');
  }
  throw e;
}