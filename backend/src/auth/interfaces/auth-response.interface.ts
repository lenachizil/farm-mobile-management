import { Role } from '@prisma/client';

export interface AuthResponse {
  accessToken: string;
  user: {
    id: string;
    email: string;
    role: Role;
    firstName: string;
    lastName: string;
    mustChangePassword: boolean;
    isActive: boolean;
  };
}