import { Inject, Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import {
	DOCUMENTO_REPOSITORY,
} from '../../domain/interfaces/documento.interface';
import type { DocumentoRepository } from '../../domain/interfaces/documento.interface';
import { Documento } from '../../domain/models/documento.model';

export type CreateDocumentoCommand = {
	titulo: string;
	descripcion?: string | null;
	carpetaId?: string | null;
	propietarioId: string;
};

@Injectable()
export class CreateDocumentoUseCase {
	constructor(
		@Inject(DOCUMENTO_REPOSITORY)
		private readonly documentoRepository: DocumentoRepository,
	) {}

	async execute(command: CreateDocumentoCommand): Promise<Documento> {
		const documento = Documento.create({
			id: randomUUID(),
			titulo: command.titulo,
			descripcion: command.descripcion,
			carpetaId: command.carpetaId,
			propietarioId: command.propietarioId,
		});

		return this.documentoRepository.create(documento);
	}
}
