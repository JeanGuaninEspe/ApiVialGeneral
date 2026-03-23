import { Inject, Injectable } from '@nestjs/common';
import { CreateAuditoriaUseCase } from '../../../auditoria/application/use-cases/create-auditoria.use-case';
import { USER_REPOSITORY } from '../../domain/interfaces/user.interface';
import type { UserRepository } from '../../domain/interfaces/user.interface';
import { User, UserRole } from '../../domain/models/user.model';

export type UpdateUserAdminCommand = {
	userId: string;
	actorUserId: string;
	fullName?: string;
	email?: string;
	username?: string;
	passwordHash?: string;
	role?: UserRole;
	isActive?: boolean;
};

@Injectable()
export class UpdateUserAdminUseCase {
	constructor(
		@Inject(USER_REPOSITORY)
		private readonly userRepository: UserRepository,
		private readonly createAuditoriaUseCase: CreateAuditoriaUseCase,
	) {}

	async execute(command: UpdateUserAdminCommand): Promise<User | null> {
		const user = await this.userRepository.findById(command.userId);

		if (!user) {
			return null;
		}

		await this.validateUniqueness(command, user.id);

		if (command.fullName !== undefined) {
			user.changeName(command.fullName);
		}

		if (command.email !== undefined) {
			user.changeEmail(command.email);
		}

		if (command.username !== undefined) {
			user.changeUsername(command.username);
		}

		if (command.passwordHash !== undefined) {
			user.changePasswordHash(command.passwordHash);
		}

		if (command.role !== undefined) {
			user.changeRole(command.role);
		}

		if (command.isActive !== undefined) {
			if (command.isActive) {
				user.activate();
			} else {
				user.deactivate();
			}
		}

		const updatedUser = await this.userRepository.update(user);
		await this.safeAuditUpdate(updatedUser.id, command.actorUserId);

		return updatedUser;
	}

	private async validateUniqueness(
		command: UpdateUserAdminCommand,
		currentUserId: string,
	): Promise<void> {
		if (command.email !== undefined) {
			const existingByEmail = await this.userRepository.findByEmail(command.email);

			if (existingByEmail && existingByEmail.id !== currentUserId) {
				throw new Error('Ya existe un usuario con ese correo');
			}
		}

		if (command.username !== undefined) {
			const existingByUsername = await this.userRepository.findByUsername(command.username);

			if (existingByUsername && existingByUsername.id !== currentUserId) {
				throw new Error('Ya existe un usuario con ese username');
			}
		}
	}

	private async safeAuditUpdate(targetUserId: string, actorUserId: string): Promise<void> {
		try {
			await this.createAuditoriaUseCase.execute({
				accion: 'ACTUALIZAR_USUARIO',
				entidad: 'USUARIO',
				entidadId: targetUserId,
				usuarioId: actorUserId,
			});
		} catch {
			// Non-blocking by design for admin update flow.
		}
	}
}