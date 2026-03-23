import { Inject, Injectable } from '@nestjs/common';
import { DOCUMENTO_REPOSITORY } from '../../domain/interfaces/documento.interface';
import type { DocumentoRepository } from '../../domain/interfaces/documento.interface';
import { Documento } from '../../domain/models/documento.model';

@Injectable()
export class ListMyDocumentosUseCase {
	constructor(
		@Inject(DOCUMENTO_REPOSITORY)
		private readonly documentoRepository: DocumentoRepository,
	) {}

	async execute(propietarioId: string): Promise<Documento[]> {
		return this.documentoRepository.findManyByPropietarioId(propietarioId);
	}
}
