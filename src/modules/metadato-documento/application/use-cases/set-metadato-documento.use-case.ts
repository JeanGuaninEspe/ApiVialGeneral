import { Inject, Injectable, ForbiddenException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import {
	METADATO_DOCUMENTO_REPOSITORY,
} from '../../domain/interfaces/metadato-documento.interface';
import type { MetadatoDocumentoRepository } from '../../domain/interfaces/metadato-documento.interface';
import { MetadatoDocumento } from '../../domain/models/metadato-documento.model';

export type SetMetadatoDocumentoCommand = {
	documentoId: string;
	clave: string;
	valor: string;
	ownerUserId: string;
};

@Injectable()
export class SetMetadatoDocumentoUseCase {
	constructor(
		@Inject(METADATO_DOCUMENTO_REPOSITORY)
		private readonly metadatoDocumentoRepository: MetadatoDocumentoRepository,
	) {}

	async execute(command: SetMetadatoDocumentoCommand): Promise<MetadatoDocumento> {
		const isOwner = await this.metadatoDocumentoRepository.isDocumentoOwnedByUser(
			command.documentoId,
			command.ownerUserId,
		);

		if (!isOwner) {
			throw new ForbiddenException('No tienes permisos para gestionar metadatos de este documento');
		}

		const metadata = MetadatoDocumento.create({
			id: randomUUID(),
			documentoId: command.documentoId,
			clave: command.clave,
			valor: command.valor,
		});

		return this.metadatoDocumentoRepository.upsert(metadata);
	}
}
