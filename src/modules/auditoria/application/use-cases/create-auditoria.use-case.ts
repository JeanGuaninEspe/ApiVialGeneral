import { Inject, Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { AUDITORIA_REPOSITORY } from '../../domain/interfaces/auditoria.interface';
import type { AuditoriaRepository } from '../../domain/interfaces/auditoria.interface';
import { Auditoria } from '../../domain/models/auditoria.model';

export type CreateAuditoriaCommand = {
	accion: string;
	entidad: string;
	entidadId: string;
	usuarioId: string;
};

@Injectable()
export class CreateAuditoriaUseCase {
	constructor(
		@Inject(AUDITORIA_REPOSITORY)
		private readonly auditoriaRepository: AuditoriaRepository,
	) {}

	async execute(command: CreateAuditoriaCommand): Promise<Auditoria> {
		const auditoria = Auditoria.create({
			id: randomUUID(),
			accion: command.accion,
			entidad: command.entidad,
			entidadId: command.entidadId,
			usuarioId: command.usuarioId,
		});

		return this.auditoriaRepository.create(auditoria);
	}
}
