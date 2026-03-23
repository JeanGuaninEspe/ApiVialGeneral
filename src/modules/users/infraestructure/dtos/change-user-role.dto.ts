import { IsEnum } from 'class-validator';
import { UserRole } from '../../domain/models/user.model';

export class ChangeUserRoleDto {
	@IsEnum(UserRole)
	role!: UserRole;
}