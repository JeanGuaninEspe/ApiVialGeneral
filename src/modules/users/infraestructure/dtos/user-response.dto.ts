import { UserRole } from '../../domain/models/user.model';

export class UserResponseDto {
	id!: string;
	fullName!: string;
	username!: string;
	email!: string;
	role!: UserRole;
	isActive!: boolean;
	createdAt!: Date;
	updatedAt!: Date;
}
