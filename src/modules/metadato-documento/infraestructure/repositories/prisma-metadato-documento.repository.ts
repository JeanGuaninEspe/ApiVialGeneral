import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../prisma.service';
import type { MetadatoDocumentoRepository } from '../../domain/interfaces/metadato-documento.interface';
import { MetadatoDocumento } from '../../domain/models/metadato-documento.model';

@Injectable()
export class PrismaMetadatoDocumentoRepository implements MetadatoDocumentoRepository {
	constructor(private readonly prismaService: PrismaService) {}

	async upsert(metadatoDocumento: MetadatoDocumento): Promise<MetadatoDocumento> {
		const data = metadatoDocumento.toPrimitives();

		const saved = await this.prismaService.metadatoDocumento.upsert({
			where: {
				documentoId_clave: {
					documentoId: data.documentoId,
					clave: data.clave,
				},
			},
			create: {
				id: data.id,
				documentoId: data.documentoId,
				clave: data.clave,
				valor: data.valor,
			},
			update: {
				valor: data.valor,
			},
		});

		return this.toDomain(saved);
	}

	async findManyByDocumentoId(documentoId: string): Promise<MetadatoDocumento[]> {
		const rows = await this.prismaService.metadatoDocumento.findMany({
			where: {
				documentoId,
			},
			orderBy: {
				clave: 'asc',
			},
		});

		return rows.map((row) => this.toDomain(row));
	}

	async deleteByDocumentoAndClave(documentoId: string, clave: string): Promise<void> {
		await this.prismaService.metadatoDocumento.deleteMany({
			where: {
				documentoId,
				clave,
			},
		});
	}

	async isDocumentoOwnedByUser(documentoId: string, userId: string): Promise<boolean> {
		const doc = await this.prismaService.documento.findFirst({
			where: {
				id: documentoId,
				propietarioId: userId,
			},
			select: {
				id: true,
			},
		});

		return Boolean(doc);
	}

	private toDomain(data: {
		id: string;
		documentoId: string;
		clave: string;
		valor: string;
	}): MetadatoDocumento {
		return MetadatoDocumento.rehydrate({
			id: data.id,
			documentoId: data.documentoId,
			clave: data.clave,
			valor: data.valor,
		});
	}
}
