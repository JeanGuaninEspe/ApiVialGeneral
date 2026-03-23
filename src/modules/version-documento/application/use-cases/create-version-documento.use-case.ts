import { Inject, Injectable, ForbiddenException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import {
	VERSION_DOCUMENTO_REPOSITORY,
} from '../../domain/interfaces/version-documento.interface';
import type { VersionDocumentoRepository } from '../../domain/interfaces/version-documento.interface';
import { VersionDocumento } from '../../domain/models/version-documento.model';

export type CreateVersionDocumentoCommand = {
	documentoId: string;
	nombreArchivo: string;
	rutaArchivo: string;
	tipoMime: string;
	tamano: number;
	userId: string;
};

@Injectable()
export class CreateVersionDocumentoUseCase {
	constructor(
		@Inject(VERSION_DOCUMENTO_REPOSITORY)
		private readonly versionDocumentoRepository: VersionDocumentoRepository,
	) {}

	async execute(command: CreateVersionDocumentoCommand): Promise<VersionDocumento> {
		const isOwner = await this.versionDocumentoRepository.isOwnedByUser(
			command.documentoId,
			command.userId,
		);

		if (!isOwner) {
			throw new ForbiddenException('No tienes permisos para versionar este documento');
		}

		const nextVersion = await this.versionDocumentoRepository.getNextVersion(command.documentoId);

		const versionDocumento = VersionDocumento.create({
			id: randomUUID(),
			documentoId: command.documentoId,
			nombreArchivo: command.nombreArchivo,
			rutaArchivo: command.rutaArchivo,
			tipoMime: command.tipoMime,
			tamano: command.tamano,
			version: nextVersion,
		});

		return this.versionDocumentoRepository.create(versionDocumento);
	}
}
