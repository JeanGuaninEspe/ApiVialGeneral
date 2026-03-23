import { Inject, Injectable, ForbiddenException } from '@nestjs/common';
import {
	PERMISO_DOCUMENTO_REPOSITORY,
} from '../../domain/interfaces/permiso-documento.interface';
import type { PermisoDocumentoRepository } from '../../domain/interfaces/permiso-documento.interface';
import { PermisoDocumento } from '../../domain/models/permiso-documento.model';

@Injectable()
export class ListPermisosByDocumentoUseCase {
	constructor(
		@Inject(PERMISO_DOCUMENTO_REPOSITORY)
		private readonly permisoDocumentoRepository: PermisoDocumentoRepository,
	) {}

	async execute(documentoId: string, ownerUserId: string): Promise<PermisoDocumento[]> {
		const isOwner = await this.permisoDocumentoRepository.isDocumentoOwnedByUser(
			documentoId,
			ownerUserId,
		);

		if (!isOwner) {
			throw new ForbiddenException('No tienes permisos para ver este recurso');
		}

		return this.permisoDocumentoRepository.findManyByDocumentoId(documentoId);
	}
}
