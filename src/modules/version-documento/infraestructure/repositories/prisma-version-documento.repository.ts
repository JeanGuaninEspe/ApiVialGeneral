import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../prisma.service';
import type { VersionDocumentoRepository } from '../../domain/interfaces/version-documento.interface';
import { VersionDocumento } from '../../domain/models/version-documento.model';

@Injectable()
export class PrismaVersionDocumentoRepository implements VersionDocumentoRepository {
	constructor(private readonly prismaService: PrismaService) {}

	async create(versionDocumento: VersionDocumento): Promise<VersionDocumento> {
		const data = versionDocumento.toPrimitives();

		const created = await this.prismaService.versionDocumento.create({
			data: {
				id: data.id,
				documentoId: data.documentoId,
				nombreArchivo: data.nombreArchivo,
				rutaArchivo: data.rutaArchivo,
				tipoMime: data.tipoMime,
				tamano: data.tamano,
				version: data.version,
				creadoEn: data.creadoEn,
			},
		});

		return this.toDomain(created);
	}

	async findManyByDocumentoId(documentoId: string): Promise<VersionDocumento[]> {
		const rows = await this.prismaService.versionDocumento.findMany({
			where: {
				documentoId,
			},
			orderBy: {
				version: 'desc',
			},
		});

		return rows.map((row) => this.toDomain(row));
	}

	async getNextVersion(documentoId: string): Promise<number> {
		const latest = await this.prismaService.versionDocumento.findFirst({
			where: {
				documentoId,
			},
			orderBy: {
				version: 'desc',
			},
			select: {
				version: true,
			},
		});

		return (latest?.version ?? 0) + 1;
	}

	async isOwnedByUser(documentoId: string, userId: string): Promise<boolean> {
		const document = await this.prismaService.documento.findFirst({
			where: {
				id: documentoId,
				propietarioId: userId,
			},
			select: {
				id: true,
			},
		});

		return Boolean(document);
	}

	private toDomain(data: {
		id: string;
		documentoId: string;
		nombreArchivo: string;
		rutaArchivo: string;
		tipoMime: string;
		tamano: number;
		version: number;
		creadoEn: Date;
	}): VersionDocumento {
		return VersionDocumento.rehydrate({
			id: data.id,
			documentoId: data.documentoId,
			nombreArchivo: data.nombreArchivo,
			rutaArchivo: data.rutaArchivo,
			tipoMime: data.tipoMime,
			tamano: data.tamano,
			version: data.version,
			creadoEn: data.creadoEn,
		});
	}
}
