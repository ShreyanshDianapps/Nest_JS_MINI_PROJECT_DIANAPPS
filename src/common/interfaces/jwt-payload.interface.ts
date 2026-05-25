import { UserRole } from '../enums/user-role.enum';

export interface JwtPayload {
  sub: string; // subject — user ID (JWT standard claim)
  email: string;
  role: UserRole;
}
