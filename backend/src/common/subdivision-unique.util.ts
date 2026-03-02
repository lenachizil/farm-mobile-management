import { ConflictException } from '@nestjs/common';
import { Prisma } from '@prisma/client';

export function throwIfSubdivisionNameUniqueError(e: unknown): never {
  if (
    e instanceof Prisma.PrismaClientKnownRequestError &&
    e.code === 'P2002'
  ) {
    throw new ConflictException('Subdivision name already exists in this farm');
  }
  throw e;
}