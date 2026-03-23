import { Inject, Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { User, UserRole } from '../../domain/models/user.model';
import { USER_REPOSITORY } from '../../domain/interfaces/user.interface';
import type { UserRepository } from '../../domain/interfaces/user.interface';

export type CreateUserCommand = {
	id?: string;
	fullName: string;
	email: string;
	passwordHash: string;
	role?: UserRole;
};

@Injectable()
export class CreateUserUseCase {
	constructor(
		@Inject(USER_REPOSITORY)
		private readonly userRepository: UserRepository,
	) {}

	async execute(command: CreateUserCommand): Promise<User> {
		const existingUser = await this.userRepository.findByEmail(command.email);

		if (existingUser) {
			throw new Error('Ya existe un usuario con ese correo');
		}

		const baseUsername = this.generateBaseUsername(command.fullName);
		const username = await this.generateUniqueUsername(baseUsername);

		const user = User.create({
			...command,
			id: command.id ?? randomUUID(),
			username,
		});

		return this.userRepository.create(user);
	}

	private generateBaseUsername(fullName: string): string {
		const tokens = fullName
			.normalize('NFD')
			.replace(/[\u0300-\u036f]/g, '')
			.toLowerCase()
			.split(/\s+/)
			.map((part) => part.replace(/[^a-z]/g, ''))
			.filter((part) => part.length > 0);

		if (tokens.length < 2) {
			throw new Error('Debes enviar al menos nombre y apellido para generar username');
		}

		const surnameIndex = tokens.length >= 4 ? tokens.length - 2 : tokens.length - 1;
		const surname = tokens[surnameIndex];
		const givenNames = tokens.slice(0, surnameIndex);

		const initials = givenNames.map((name) => name[0]).join('');
		const base = `${initials}${surname}`.replace(/[^a-z0-9]/g, '');

		if (base.length < 3) {
			throw new Error('No se pudo generar un username válido desde fullName');
		}

		return base;
	}

	private async generateUniqueUsername(baseUsername: string): Promise<string> {
		let candidate = baseUsername;
		let suffix = 1;

		while (await this.userRepository.findByUsername(candidate)) {
			candidate = `${baseUsername}${suffix}`;
			suffix += 1;
		}

		return candidate;
	}
}

