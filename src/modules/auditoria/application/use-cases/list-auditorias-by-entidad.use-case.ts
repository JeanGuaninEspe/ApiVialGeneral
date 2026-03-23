import { Inject, Injectable } from '@nestjs/common';
import { AUDITORIA_REPOSITORY } from '../../domain/interfaces/auditoria.interface';
import type { AuditoriaRepository } from '../../domain/interfaces/auditoria.interface';
import { Auditoria } from '../../domain/models/auditoria.model';

@Injectable()
export class ListAuditoriasByEntidadUseCase {
	constructor(
		@Inject(AUDITORIA_REPOSITORY)
		private readonly auditoriaRepository: AuditoriaRepository,
	) {}

	async execute(entidad: string, entidadId: string): Promise<Auditoria[]> {
		return this.auditoriaRepository.findManyByEntidad(entidad, entidadId);
	}
}
