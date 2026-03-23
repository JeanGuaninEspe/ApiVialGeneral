import { Inject, Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import {
	CARPETA_REPOSITORY,
} from '../../domain/interfaces/carpeta.interface';
import type { CarpetaRepository } from '../../domain/interfaces/carpeta.interface';
import { Carpeta } from '../../domain/models/carpeta.model';

export type CreateCarpetaCommand = {
	nombre: string;
	padreId?: string | null;
};

@Injectable()
export class CreateCarpetaUseCase {
	constructor(
		@Inject(CARPETA_REPOSITORY)
		private readonly carpetaRepository: CarpetaRepository,
	) {}

	async execute(command: CreateCarpetaCommand): Promise<Carpeta> {
		if (command.padreId) {
			const parent = await this.carpetaRepository.findById(command.padreId);

			if (!parent) {
				throw new Error('La carpeta padre no existe');
			}
		}

		const carpeta = Carpeta.create({
			id: randomUUID(),
			nombre: command.nombre,
			padreId: command.padreId,
		});

		return this.carpetaRepository.create(carpeta);
	}
}
