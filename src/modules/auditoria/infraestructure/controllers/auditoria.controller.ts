import { BadRequestException, Body, Controller, Get, Param, Post } from '@nestjs/common';
import { CurrentUser } from '../../../auth/infraestructure/decorators/current-user.decorator';
import { Roles } from '../../../auth/infraestructure/decorators/roles.decorator';
import { UserRole } from '../../../users/domain/models/user.model';
import { CreateAuditoriaUseCase } from '../../application/use-cases/create-auditoria.use-case';
import { ListAuditoriasByEntidadUseCase } from '../../application/use-cases/list-auditorias-by-entidad.use-case';
import { ListMyAuditoriasUseCase } from '../../application/use-cases/list-my-auditorias.use-case';
import { Auditoria } from '../../domain/models/auditoria.model';
import { AuditoriaResponseDto } from '../dtos/auditoria-response.dto';
import { CreateAuditoriaDto } from '../dtos/create-auditoria.dto';

@Controller('auditorias')
export class AuditoriaController {
	constructor(
		private readonly createAuditoriaUseCase: CreateAuditoriaUseCase,
		private readonly listMyAuditoriasUseCase: ListMyAuditoriasUseCase,
		private readonly listAuditoriasByEntidadUseCase: ListAuditoriasByEntidadUseCase,
	) {}

	@Post()
	async create(
		@Body() dto: CreateAuditoriaDto,
		@CurrentUser('sub') usuarioId: string,
	): Promise<AuditoriaResponseDto> {
		try {
			const audit = await this.createAuditoriaUseCase.execute({
				accion: dto.accion,
				entidad: dto.entidad,
				entidadId: dto.entidadId,
				usuarioId,
			});

			return this.toResponse(audit);
		} catch (error) {
			if (error instanceof Error) {
				throw new BadRequestException(error.message);
			}

			throw error;
		}
	}

	@Get('mine')
	async mine(@CurrentUser('sub') usuarioId: string): Promise<AuditoriaResponseDto[]> {
		const audits = await this.listMyAuditoriasUseCase.execute(usuarioId);
		return audits.map((audit) => this.toResponse(audit));
	}

	@Roles(UserRole.ADMIN)
	@Get('entidad/:entidad/:entidadId')
	async byEntidad(
		@Param('entidad') entidad: string,
		@Param('entidadId') entidadId: string,
	): Promise<AuditoriaResponseDto[]> {
		const audits = await this.listAuditoriasByEntidadUseCase.execute(entidad, entidadId);
		return audits.map((audit) => this.toResponse(audit));
	}

	private toResponse(audit: Auditoria): AuditoriaResponseDto {
		return {
			id: audit.id,
			accion: audit.accion,
			entidad: audit.entidad,
			entidadId: audit.entidadId,
			usuarioId: audit.usuarioId,
			creadoEn: audit.creadoEn,
		};
	}
}
