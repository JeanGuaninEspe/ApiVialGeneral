import { Inject, Injectable, ForbiddenException } from '@nestjs/common';
import {
	METADATO_DOCUMENTO_REPOSITORY,
} from '../../domain/interfaces/metadato-documento.interface';
import type { MetadatoDocumentoRepository } from '../../domain/interfaces/metadato-documento.interface';

export type RemoveMetadatoDocumentoCommand = {
	documentoId: string;
	clave: string;
	ownerUserId: string;
};

@Injectable()
export class RemoveMetadatoDocumentoUseCase {
	constructor(
		@Inject(METADATO_DOCUMENTO_REPOSITORY)
		private readonly metadatoDocumentoRepository: MetadatoDocumentoRepository,
	) {}

	async execute(command: RemoveMetadatoDocumentoCommand): Promise<void> {
		const isOwner = await this.metadatoDocumentoRepository.isDocumentoOwnedByUser(
			command.documentoId,
			command.ownerUserId,
		);

		if (!isOwner) {
			throw new ForbiddenException('No tienes permisos para gestionar metadatos de este documento');
		}

		await this.metadatoDocumentoRepository.deleteByDocumentoAndClave(
			command.documentoId,
			command.clave,
		);
	}
}
