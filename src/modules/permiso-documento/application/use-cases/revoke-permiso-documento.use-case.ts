import { Inject, Injectable, ForbiddenException } from '@nestjs/common';
import {
	PERMISO_DOCUMENTO_REPOSITORY,
} from '../../domain/interfaces/permiso-documento.interface';
import type { PermisoDocumentoRepository } from '../../domain/interfaces/permiso-documento.interface';

export type RevokePermisoDocumentoCommand = {
	documentoId: string;
	usuarioId: string;
	ownerUserId: string;
};

@Injectable()
export class RevokePermisoDocumentoUseCase {
	constructor(
		@Inject(PERMISO_DOCUMENTO_REPOSITORY)
		private readonly permisoDocumentoRepository: PermisoDocumentoRepository,
	) {}

	async execute(command: RevokePermisoDocumentoCommand): Promise<void> {
		const isOwner = await this.permisoDocumentoRepository.isDocumentoOwnedByUser(
			command.documentoId,
			command.ownerUserId,
		);

		if (!isOwner) {
			throw new ForbiddenException('No tienes permisos para gestionar este documento');
		}

		await this.permisoDocumentoRepository.deleteByDocumentoAndUsuario(
			command.documentoId,
			command.usuarioId,
		);
	}
}
