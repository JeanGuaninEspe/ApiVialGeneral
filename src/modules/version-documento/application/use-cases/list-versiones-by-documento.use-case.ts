import { Inject, Injectable, ForbiddenException } from '@nestjs/common';
import {
	VERSION_DOCUMENTO_REPOSITORY,
} from '../../domain/interfaces/version-documento.interface';
import type { VersionDocumentoRepository } from '../../domain/interfaces/version-documento.interface';
import { VersionDocumento } from '../../domain/models/version-documento.model';

@Injectable()
export class ListVersionesByDocumentoUseCase {
	constructor(
		@Inject(VERSION_DOCUMENTO_REPOSITORY)
		private readonly versionDocumentoRepository: VersionDocumentoRepository,
	) {}

	async execute(documentoId: string, userId: string): Promise<VersionDocumento[]> {
		const isOwner = await this.versionDocumentoRepository.isOwnedByUser(documentoId, userId);

		if (!isOwner) {
			throw new ForbiddenException('No tienes permisos para ver versiones de este documento');
		}

		return this.versionDocumentoRepository.findManyByDocumentoId(documentoId);
	}
}
