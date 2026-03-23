import { UserRole } from '../../../users/domain/models/user.model';

export class LoginResponseDto {
	accessToken!: string;
	tokenType!: 'Bearer';
	user!: {
		id: string;
		username: string;
		role: UserRole;
	};
}
