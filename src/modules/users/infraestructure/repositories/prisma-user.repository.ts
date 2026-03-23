import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../prisma.service';
import {
	UserRepository,
} from '../../domain/interfaces/user.interface';
import { User, UserRole } from '../../domain/models/user.model';

@Injectable()
export class PrismaUserRepository implements UserRepository {
	constructor(private readonly prismaService: PrismaService) {}

	async create(user: User): Promise<User> {
		const data = user.toPrimitives();

		const createdUser = await this.prismaService.usuario.create({
			data: {
				id: data.id,
				nombre: data.fullName,
				correo: data.email,
				username: data.username,
				passwordHash: data.passwordHash,
				rol: this.toPrismaRole(data.role),
				activo: data.isActive,
				creadoEn: data.createdAt,
			},
		});

		return this.toDomain(createdUser);
	}

	async findMany(): Promise<User[]> {
		const users = await this.prismaService.usuario.findMany({
			orderBy: {
				creadoEn: 'desc',
			},
		});

		return users.map((user) => this.toDomain(user));
	}

	async findById(id: string): Promise<User | null> {
		const foundUser = await this.prismaService.usuario.findUnique({
			where: { id },
		});

		if (!foundUser) {
			return null;
		}

		return this.toDomain(foundUser);
	}

	async findByEmail(email: string): Promise<User | null> {
		const normalizedEmail = email.trim().toLowerCase();

		const foundUser = await this.prismaService.usuario.findUnique({
			where: { correo: normalizedEmail },
		});

		if (!foundUser) {
			return null;
		}

		return this.toDomain(foundUser);
	}

	async findByUsername(username: string): Promise<User | null> {
		const normalizedUsername = username.trim().toLowerCase();

		const foundUser = await this.prismaService.usuario.findUnique({
			where: { username: normalizedUsername },
		});

		if (!foundUser) {
			return null;
		}

		return this.toDomain(foundUser);
	}

	async findByResetToken(token: string): Promise<User | null> {
		const foundUser = await this.prismaService.usuario.findFirst({
			where: { resetPasswordToken: token },
		});

		if (!foundUser) {
			return null;
		}

		return this.toDomain(foundUser);
	}

	async update(user: User): Promise<User> {
		const data = user.toPrimitives();

		const updatedUser = await this.prismaService.usuario.update({
			where: { id: data.id },
			data: {
				nombre: data.fullName,
				correo: data.email,
				username: data.username,
				passwordHash: data.passwordHash,
				rol: this.toPrismaRole(data.role),
				activo: data.isActive,
				resetPasswordToken: data.resetPasswordToken,
				resetPasswordExpires: data.resetPasswordExpires,
			},
		});

		return this.toDomain(updatedUser);
	}

	async updateRole(id: string, role: UserRole): Promise<User | null> {
		const foundUser = await this.prismaService.usuario.findUnique({
			where: { id },
		});

		if (!foundUser) {
			return null;
		}

		const updatedUser = await this.prismaService.usuario.update({
			where: { id },
			data: {
				rol: this.toPrismaRole(role),
			},
		});

		return this.toDomain(updatedUser);
	}

	private toDomain(user: {
		id: string;
		nombre: string;
		correo: string;
		username: string;
		passwordHash: string;
		rol: string;
		activo: boolean;
		resetPasswordToken: string | null;
		resetPasswordExpires: Date | null;
		creadoEn: Date;
	}): User {
		return User.rehydrate({
			id: user.id,
			fullName: user.nombre,
			username: user.username,
			email: user.correo,
			passwordHash: user.passwordHash,
			role: this.toDomainRole(user.rol),
			isActive: user.activo,
			resetPasswordToken: user.resetPasswordToken,
			resetPasswordExpires: user.resetPasswordExpires,
			createdAt: user.creadoEn,
			updatedAt: user.creadoEn,
		});
	}

	private toDomainRole(role: string): UserRole {
		if (role === 'USUARIO') {
			return UserRole.USER;
		}

		if (Object.values(UserRole).includes(role as UserRole)) {
			return role as UserRole;
		}

		return UserRole.USER;
	}

	private toPrismaRole(role: UserRole): string {
		if (role === UserRole.USER) {
			return 'USUARIO';
		}

		return role;
	}
}

