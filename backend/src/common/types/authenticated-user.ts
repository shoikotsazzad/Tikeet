import { UserRole } from '../../modules/users/user.schema';

export interface AuthenticatedUser {
  userId: string;
  email: string;
  role: UserRole;
  organizationId?: string;
}
