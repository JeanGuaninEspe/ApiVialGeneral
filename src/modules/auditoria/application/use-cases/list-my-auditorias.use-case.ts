import { Inject, Injectable } from '@nestjs/common';
import { AUDITORIA_REPOSITORY } from '../../domain/interfaces/auditoria.interface';
import type { AuditoriaRepository } from '../../domain/interfaces/auditoria.interface';
import { Auditoria } from '../../domain/models/auditoria.model';

@Injectable()
export class ListMyAuditoriasUseCase {
	constructor(
		@Inject(AUDITORIA_REPOSITORY)
		private readonly auditoriaRepository: AuditoriaRepository,
	) {}

	async execute(usuarioId: string): Promise<Auditoria[]> {
		return this.auditoriaRepository.findManyByUsuarioId(usuarioId);
	}
}
