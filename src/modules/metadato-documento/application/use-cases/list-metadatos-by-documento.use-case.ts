import { Inject, Injectable, ForbiddenException } from '@nestjs/common';
import {
	METADATO_DOCUMENTO_REPOSITORY,
} from '../../domain/interfaces/metadato-documento.interface';
import type { MetadatoDocumentoRepository } from '../../domain/interfaces/metadato-documento.interface';
import { MetadatoDocumento } from '../../domain/models/metadato-documento.model';

@Injectable()
export class ListMetadatosByDocumentoUseCase {
	constructor(
		@Inject(METADATO_DOCUMENTO_REPOSITORY)
		private readonly metadatoDocumentoRepository: MetadatoDocumentoRepository,
	) {}

	async execute(documentoId: string, ownerUserId: string): Promise<MetadatoDocumento[]> {
		const isOwner = await this.metadatoDocumentoRepository.isDocumentoOwnedByUser(
			documentoId,
			ownerUserId,
		);

		if (!isOwner) {
			throw new ForbiddenException('No tienes permisos para ver metadatos de este documento');
		}

		return this.metadatoDocumentoRepository.findManyByDocumentoId(documentoId);
	}
}
