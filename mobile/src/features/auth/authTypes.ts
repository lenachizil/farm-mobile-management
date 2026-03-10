export type UserRole = "ADMIN" | "OWNER" | "EMPLOYEE";

export type SubdivisionType =
  | "FIELD"
  | "BARN"
  | "WAREHOUSE"
  | "GREENHOUSE"
  | "OTHER";

export type AuthUser = {
  id: string;
  email: string;
  role: UserRole;
  firstName: string;
  lastName: string;
  mustChangePassword: boolean;
  isActive: boolean;
};

export type AuthResponse = {
  accessToken: string;
  user: AuthUser;
};

export type SignupRequest = {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  birthDate: string;
};

export type LoginRequest = {
  email: string;
  password: string;
};

export type ChangePasswordRequest = {
  oldPassword: string;
  newPassword: string;
};

export type ChangePasswordResponse = {
  message: string;
};

export type LogoutResponse = {
  message: string;
};

export type MeSubdivision = {
  id: string;
  name: string;
  type: SubdivisionType;
  isActive: boolean;
};

export type MeFarmOwned = {
  id: string;
  name: string;
};

export type MeResponse = {
  id: string;
  email: string;
  role: UserRole;
  mustChangePassword: boolean;
  isActive: boolean;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  birthDate: string;
  farmId: string | null;
  subdivisionId: string | null;
  createdAt: string;
  updatedAt: string;
  subdivision: MeSubdivision | null;
  farmOwned: MeFarmOwned | null;
};

export type UpdateMeRequest = {
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
};