import { User } from '../models/user.model';
import { UserRole } from '../models/user.model';

export const USER_REPOSITORY = Symbol('USER_REPOSITORY');

export interface UserRepository {
	create(user: User): Promise<User>;
	findMany(): Promise<User[]>;
	findById(id: string): Promise<User | null>;
	findByEmail(email: string): Promise<User | null>;
	findByUsername(username: string): Promise<User | null>;
	findByResetToken(token: string): Promise<User | null>;
	update(user: User): Promise<User>;
	updateRole(id: string, role: UserRole): Promise<User | null>;
}

