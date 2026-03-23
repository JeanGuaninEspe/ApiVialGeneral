import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../prisma.service';
import type { AuditoriaRepository } from '../../domain/interfaces/auditoria.interface';
import { Auditoria } from '../../domain/models/auditoria.model';

@Injectable()
export class PrismaAuditoriaRepository implements AuditoriaRepository {
	constructor(private readonly prismaService: PrismaService) {}

	async create(auditoria: Auditoria): Promise<Auditoria> {
		const data = auditoria.toPrimitives();

		const created = await this.prismaService.auditoria.create({
			data: {
				id: data.id,
				accion: data.accion,
				entidad: data.entidad,
				entidadId: data.entidadId,
				usuarioId: data.usuarioId,
				creadoEn: data.creadoEn,
			},
		});

		return this.toDomain(created);
	}

	async findManyByUsuarioId(usuarioId: string): Promise<Auditoria[]> {
		const rows = await this.prismaService.auditoria.findMany({
			where: { usuarioId },
			orderBy: { creadoEn: 'desc' },
		});

		return rows.map((row) => this.toDomain(row));
	}

	async findManyByEntidad(entidad: string, entidadId: string): Promise<Auditoria[]> {
		const rows = await this.prismaService.auditoria.findMany({
			where: {
				entidad,
				entidadId,
			},
			orderBy: { creadoEn: 'desc' },
		});

		return rows.map((row) => this.toDomain(row));
	}

	private toDomain(data: {
		id: string;
		accion: string;
		entidad: string;
		entidadId: string;
		usuarioId: string;
		creadoEn: Date;
	}): Auditoria {
		return Auditoria.rehydrate({
			id: data.id,
			accion: data.accion,
			entidad: data.entidad,
			entidadId: data.entidadId,
			usuarioId: data.usuarioId,
			creadoEn: data.creadoEn,
		});
	}
}
