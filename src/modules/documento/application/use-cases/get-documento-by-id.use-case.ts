import { Inject, Injectable } from '@nestjs/common';
import { DOCUMENTO_REPOSITORY } from '../../domain/interfaces/documento.interface';
import type { DocumentoRepository } from '../../domain/interfaces/documento.interface';
import { Documento } from '../../domain/models/documento.model';

@Injectable()
export class GetDocumentoByIdUseCase {
	constructor(
		@Inject(DOCUMENTO_REPOSITORY)
		private readonly documentoRepository: DocumentoRepository,
	) {}

	async execute(id: string): Promise<Documento | null> {
		return this.documentoRepository.findById(id);
	}
}
