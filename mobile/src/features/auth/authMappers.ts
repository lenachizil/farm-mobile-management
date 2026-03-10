import { AuthUser, MeResponse } from "./authTypes";

export function mapMeToAuthUser(me: MeResponse): AuthUser {
  return {
    id: me.id,
    email: me.email,
    role: me.role,
    firstName: me.firstName,
    lastName: me.lastName,
    mustChangePassword: me.mustChangePassword,
    isActive: me.isActive,
  };
}