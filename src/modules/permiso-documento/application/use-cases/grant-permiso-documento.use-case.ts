import { Inject, Injectable, ForbiddenException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import {
	PERMISO_DOCUMENTO_REPOSITORY,
} from '../../domain/interfaces/permiso-documento.interface';
import type { PermisoDocumentoRepository } from '../../domain/interfaces/permiso-documento.interface';
import {
	PermisoDocumento,
	TipoPermisoDocumento,
} from '../../domain/models/permiso-documento.model';

export type GrantPermisoDocumentoCommand = {
	documentoId: string;
	usuarioId: string;
	permiso: TipoPermisoDocumento;
	ownerUserId: string;
};

@Injectable()
export class GrantPermisoDocumentoUseCase {
	constructor(
		@Inject(PERMISO_DOCUMENTO_REPOSITORY)
		private readonly permisoDocumentoRepository: PermisoDocumentoRepository,
	) {}

	async execute(command: GrantPermisoDocumentoCommand): Promise<PermisoDocumento> {
		const isOwner = await this.permisoDocumentoRepository.isDocumentoOwnedByUser(
			command.documentoId,
			command.ownerUserId,
		);

		if (!isOwner) {
			throw new ForbiddenException('No tienes permisos para gestionar este documento');
		}

		const permission = PermisoDocumento.create({
			id: randomUUID(),
			documentoId: command.documentoId,
			usuarioId: command.usuarioId,
			permiso: command.permiso,
		});

		return this.permisoDocumentoRepository.upsert(permission);
	}
}
