import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../prisma.service';
import type { PermisoDocumentoRepository } from '../../domain/interfaces/permiso-documento.interface';
import {
	PermisoDocumento,
	TipoPermisoDocumento,
} from '../../domain/models/permiso-documento.model';

@Injectable()
export class PrismaPermisoDocumentoRepository implements PermisoDocumentoRepository {
	constructor(private readonly prismaService: PrismaService) {}

	async upsert(permisoDocumento: PermisoDocumento): Promise<PermisoDocumento> {
		const data = permisoDocumento.toPrimitives();

		const saved = await this.prismaService.permisoDocumento.upsert({
			where: {
				documentoId_usuarioId: {
					documentoId: data.documentoId,
					usuarioId: data.usuarioId,
				},
			},
			create: {
				id: data.id,
				documentoId: data.documentoId,
				usuarioId: data.usuarioId,
				permiso: this.toPrismaPermiso(data.permiso),
			},
			update: {
				permiso: this.toPrismaPermiso(data.permiso),
			},
		});

		return this.toDomain(saved);
	}

	async findManyByDocumentoId(documentoId: string): Promise<PermisoDocumento[]> {
		const rows = await this.prismaService.permisoDocumento.findMany({
			where: {
				documentoId,
			},
			orderBy: {
				usuarioId: 'asc',
			},
		});

		return rows.map((row) => this.toDomain(row));
	}

	async deleteByDocumentoAndUsuario(documentoId: string, usuarioId: string): Promise<void> {
		await this.prismaService.permisoDocumento.deleteMany({
			where: {
				documentoId,
				usuarioId,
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

	async hasRequiredAccess(
		documentoId: string,
		userId: string,
		requiredPermiso: TipoPermisoDocumento,
	): Promise<boolean> {
		if (await this.isDocumentoOwnedByUser(documentoId, userId)) {
			return true;
		}

		const permission = await this.prismaService.permisoDocumento.findFirst({
			where: {
				documentoId,
				usuarioId: userId,
			},
			select: {
				permiso: true,
			},
		});

		if (!permission) {
			return false;
		}

		const grantedLevel = this.toPermisoLevel(this.toDomainPermiso(permission.permiso));
		const requiredLevel = this.toPermisoLevel(requiredPermiso);

		return grantedLevel >= requiredLevel;
	}

	private toDomain(data: {
		id: string;
		documentoId: string;
		usuarioId: string;
		permiso: string;
	}): PermisoDocumento {
		return PermisoDocumento.rehydrate({
			id: data.id,
			documentoId: data.documentoId,
			usuarioId: data.usuarioId,
			permiso: this.toDomainPermiso(data.permiso),
		});
	}

	private toPrismaPermiso(permiso: TipoPermisoDocumento): string {
		return permiso;
	}

	private toDomainPermiso(permiso: string): TipoPermisoDocumento {
		if (permiso === TipoPermisoDocumento.ADMIN) {
			return TipoPermisoDocumento.ADMIN;
		}

		if (permiso === TipoPermisoDocumento.EDICION) {
			return TipoPermisoDocumento.EDICION;
		}

		return TipoPermisoDocumento.LECTURA;
	}

	private toPermisoLevel(permiso: TipoPermisoDocumento): number {
		if (permiso === TipoPermisoDocumento.ADMIN) {
			return 3;
		}

		if (permiso === TipoPermisoDocumento.EDICION) {
			return 2;
		}

		return 1;
	}
}
