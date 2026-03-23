import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../prisma.service';
import type { CarpetaRepository } from '../../domain/interfaces/carpeta.interface';
import { Carpeta } from '../../domain/models/carpeta.model';

@Injectable()
export class PrismaCarpetaRepository implements CarpetaRepository {
	constructor(private readonly prismaService: PrismaService) {}

	async create(carpeta: Carpeta): Promise<Carpeta> {
		const data = carpeta.toPrimitives();

		const created = await this.prismaService.carpeta.create({
			data: {
				id: data.id,
				nombre: data.nombre,
				padreId: data.padreId,
				creadoEn: data.creadoEn,
			},
		});

		return this.toDomain(created);
	}

	async findById(id: string): Promise<Carpeta | null> {
		const found = await this.prismaService.carpeta.findUnique({
			where: { id },
		});

		if (!found) {
			return null;
		}

		return this.toDomain(found);
	}

	async findByParentId(parentId: string | null): Promise<Carpeta[]> {
		const rows = await this.prismaService.carpeta.findMany({
			where: {
				padreId: parentId,
			},
			orderBy: {
				nombre: 'asc',
			},
		});

		return rows.map((row) => this.toDomain(row));
	}

	private toDomain(data: {
		id: string;
		nombre: string;
		padreId: string | null;
		creadoEn: Date;
	}): Carpeta {
		return Carpeta.rehydrate({
			id: data.id,
			nombre: data.nombre,
			padreId: data.padreId,
			creadoEn: data.creadoEn,
		});
	}
}
