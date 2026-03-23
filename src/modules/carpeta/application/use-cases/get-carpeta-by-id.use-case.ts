import { Inject, Injectable } from '@nestjs/common';
import { CARPETA_REPOSITORY } from '../../domain/interfaces/carpeta.interface';
import type { CarpetaRepository } from '../../domain/interfaces/carpeta.interface';
import { Carpeta } from '../../domain/models/carpeta.model';

@Injectable()
export class GetCarpetaByIdUseCase {
	constructor(
		@Inject(CARPETA_REPOSITORY)
		private readonly carpetaRepository: CarpetaRepository,
	) {}

	async execute(id: string): Promise<Carpeta | null> {
		return this.carpetaRepository.findById(id);
	}
}
