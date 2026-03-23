import { UserRole } from '../../../users/domain/models/user.model';

export interface JwtPayload {
	sub: string;
	username: string;
	role: UserRole;
}
