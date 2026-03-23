import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../prisma.service';
import type { DocumentoRepository } from '../../domain/interfaces/documento.interface';
import { Documento, DocumentoEstado } from '../../domain/models/documento.model';

@Injectable()
export class PrismaDocumentoRepository implements DocumentoRepository {
	constructor(private readonly prismaService: PrismaService) {}

	async create(documento: Documento): Promise<Documento> {
		const data = documento.toPrimitives();

		const created = await this.prismaService.documento.create({
			data: {
				id: data.id,
				titulo: data.titulo,
				descripcion: data.descripcion,
				estado: this.toPrismaEstado(data.estado),
				carpetaId: data.carpetaId,
				propietarioId: data.propietarioId,
				creadoEn: data.creadoEn,
			},
		});

		return this.toDomain(created);
	}

	async findById(id: string): Promise<Documento | null> {
		const found = await this.prismaService.documento.findUnique({
			where: { id },
		});

		if (!found) {
			return null;
		}

		return this.toDomain(found);
	}

	async findManyByPropietarioId(propietarioId: string): Promise<Documento[]> {
		const rows = await this.prismaService.documento.findMany({
			where: { propietarioId },
			orderBy: {
				creadoEn: 'desc',
			},
		});

		return rows.map((row) => this.toDomain(row));
	}

	private toDomain(data: {
		id: string;
		titulo: string;
		descripcion: string | null;
		estado: string;
		carpetaId: string | null;
		propietarioId: string;
		creadoEn: Date;
		actualizadoEn: Date;
	}): Documento {
		return Documento.rehydrate({
			id: data.id,
			titulo: data.titulo,
			descripcion: data.descripcion,
			estado: this.toDomainEstado(data.estado),
			carpetaId: data.carpetaId,
			propietarioId: data.propietarioId,
			creadoEn: data.creadoEn,
			actualizadoEn: data.actualizadoEn,
		});
	}

	private toDomainEstado(estado: string): DocumentoEstado {
		if (estado === DocumentoEstado.BORRADOR) {
			return DocumentoEstado.BORRADOR;
		}

		return DocumentoEstado.BORRADOR;
	}

	private toPrismaEstado(estado: DocumentoEstado): string {
		return estado;
	}
}
