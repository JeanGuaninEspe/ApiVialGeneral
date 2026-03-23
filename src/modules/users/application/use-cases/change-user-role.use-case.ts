import { Inject, Injectable } from '@nestjs/common';
import { CreateAuditoriaUseCase } from '../../../auditoria/application/use-cases/create-auditoria.use-case';
import { USER_REPOSITORY } from '../../domain/interfaces/user.interface';
import type { UserRepository } from '../../domain/interfaces/user.interface';
import { User, UserRole } from '../../domain/models/user.model';

export type ChangeUserRoleCommand = {
	userId: string;
	role: UserRole;
	actorUserId: string;
};

@Injectable()
export class ChangeUserRoleUseCase {
	constructor(
		@Inject(USER_REPOSITORY)
		private readonly userRepository: UserRepository,
		private readonly createAuditoriaUseCase: CreateAuditoriaUseCase,
	) {}

	async execute(command: ChangeUserRoleCommand): Promise<User | null> {
		const updatedUser = await this.userRepository.updateRole(command.userId, command.role);

		if (!updatedUser) {
			return null;
		}

		await this.safeAuditRoleChange(updatedUser.id, command.actorUserId);

		return updatedUser;
	}

	private async safeAuditRoleChange(targetUserId: string, actorUserId: string): Promise<void> {
		try {
			await this.createAuditoriaUseCase.execute({
				accion: 'CAMBIAR_ROL_USUARIO',
				entidad: 'USUARIO',
				entidadId: targetUserId,
				usuarioId: actorUserId,
			});
		} catch {
			// Non-blocking by design for role update flow.
		}
	}
}