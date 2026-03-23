import {
	BadRequestException,
	Body,
	Controller,
	Delete,
	Get,
	Param,
	ParseUUIDPipe,
	Post,
} from '@nestjs/common';
import { CurrentUser } from '../../../auth/infraestructure/decorators/current-user.decorator';
import { AuditAction } from '../../../auditoria/infraestructure/decorators/audit-action.decorator';
import { RequireDocumentPermission } from '../decorators/require-document-permission.decorator';
import { GrantPermisoDocumentoUseCase } from '../../application/use-cases/grant-permiso-documento.use-case';
import { ListPermisosByDocumentoUseCase } from '../../application/use-cases/list-permisos-by-documento.use-case';
import { RevokePermisoDocumentoUseCase } from '../../application/use-cases/revoke-permiso-documento.use-case';
import { PermisoDocumento } from '../../domain/models/permiso-documento.model';
import { TipoPermisoDocumento } from '../../domain/models/permiso-documento.model';
import { GrantPermisoDocumentoDto } from '../dtos/grant-permiso-documento.dto';
import { PermisoDocumentoResponseDto } from '../dtos/permiso-documento-response.dto';

@Controller('permisos-documento')
export class PermisoDocumentoController {
	constructor(
		private readonly grantPermisoDocumentoUseCase: GrantPermisoDocumentoUseCase,
		private readonly listPermisosByDocumentoUseCase: ListPermisosByDocumentoUseCase,
		private readonly revokePermisoDocumentoUseCase: RevokePermisoDocumentoUseCase,
	) {}

	@AuditAction({
		accion: 'OTORGAR_PERMISO_DOCUMENTO',
		entidad: 'DOCUMENTO',
		entidadIdBodyKey: 'documentoId',
	})
	@RequireDocumentPermission(TipoPermisoDocumento.ADMIN, {
		source: 'body',
		key: 'documentoId',
	})
	@Post()
	async grant(
		@Body() dto: GrantPermisoDocumentoDto,
		@CurrentUser('sub') ownerUserId: string,
	): Promise<PermisoDocumentoResponseDto> {
		try {
			const permission = await this.grantPermisoDocumentoUseCase.execute({
				documentoId: dto.documentoId,
				usuarioId: dto.usuarioId,
				permiso: dto.permiso,
				ownerUserId,
			});

			return this.toResponse(permission);
		} catch (error) {
			if (error instanceof Error) {
				throw new BadRequestException(error.message);
			}

			throw error;
		}
	}

	@RequireDocumentPermission(TipoPermisoDocumento.ADMIN, {
		source: 'param',
		key: 'documentoId',
	})
	@Get('documento/:documentoId')
	async listByDocumento(
		@Param('documentoId', new ParseUUIDPipe({ version: '4' })) documentoId: string,
		@CurrentUser('sub') ownerUserId: string,
	): Promise<PermisoDocumentoResponseDto[]> {
		const permissions = await this.listPermisosByDocumentoUseCase.execute(
			documentoId,
			ownerUserId,
		);

		return permissions.map((permission) => this.toResponse(permission));
	}

	@AuditAction({
		accion: 'REVOCAR_PERMISO_DOCUMENTO',
		entidad: 'DOCUMENTO',
		entidadIdParamKey: 'documentoId',
	})
	@RequireDocumentPermission(TipoPermisoDocumento.ADMIN, {
		source: 'param',
		key: 'documentoId',
	})
	@Delete('documento/:documentoId/usuario/:usuarioId')
	async revoke(
		@Param('documentoId', new ParseUUIDPipe({ version: '4' })) documentoId: string,
		@Param('usuarioId', new ParseUUIDPipe({ version: '4' })) usuarioId: string,
		@CurrentUser('sub') ownerUserId: string,
	): Promise<{ success: boolean }> {
		await this.revokePermisoDocumentoUseCase.execute({
			documentoId,
			usuarioId,
			ownerUserId,
		});

		return { success: true };
	}

	private toResponse(permission: PermisoDocumento): PermisoDocumentoResponseDto {
		return {
			id: permission.id,
			documentoId: permission.documentoId,
			usuarioId: permission.usuarioId,
			permiso: permission.permiso,
		};
	}
}
