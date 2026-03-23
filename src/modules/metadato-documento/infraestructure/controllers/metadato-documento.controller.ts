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
import { RequireDocumentPermission } from '../../../permiso-documento/infraestructure/decorators/require-document-permission.decorator';
import { TipoPermisoDocumento } from '../../../permiso-documento/domain/models/permiso-documento.model';
import { ListMetadatosByDocumentoUseCase } from '../../application/use-cases/list-metadatos-by-documento.use-case';
import { RemoveMetadatoDocumentoUseCase } from '../../application/use-cases/remove-metadato-documento.use-case';
import { SetMetadatoDocumentoUseCase } from '../../application/use-cases/set-metadato-documento.use-case';
import { MetadatoDocumento } from '../../domain/models/metadato-documento.model';
import { MetadatoDocumentoResponseDto } from '../dtos/metadato-documento-response.dto';
import { SetMetadatoDocumentoDto } from '../dtos/set-metadato-documento.dto';

@Controller('metadatos-documento')
export class MetadatoDocumentoController {
	constructor(
		private readonly setMetadatoDocumentoUseCase: SetMetadatoDocumentoUseCase,
		private readonly listMetadatosByDocumentoUseCase: ListMetadatosByDocumentoUseCase,
		private readonly removeMetadatoDocumentoUseCase: RemoveMetadatoDocumentoUseCase,
	) {}

	@AuditAction({
		accion: 'SET_METADATO_DOCUMENTO',
		entidad: 'DOCUMENTO',
		entidadIdBodyKey: 'documentoId',
	})
	@RequireDocumentPermission(TipoPermisoDocumento.EDICION, {
		source: 'body',
		key: 'documentoId',
	})
	@Post()
	async set(
		@Body() dto: SetMetadatoDocumentoDto,
		@CurrentUser('sub') ownerUserId: string,
	): Promise<MetadatoDocumentoResponseDto> {
		try {
			const metadata = await this.setMetadatoDocumentoUseCase.execute({
				documentoId: dto.documentoId,
				clave: dto.clave,
				valor: dto.valor,
				ownerUserId,
			});

			return this.toResponse(metadata);
		} catch (error) {
			if (error instanceof Error) {
				throw new BadRequestException(error.message);
			}

			throw error;
		}
	}

	@RequireDocumentPermission(TipoPermisoDocumento.LECTURA, {
		source: 'param',
		key: 'documentoId',
	})
	@Get('documento/:documentoId')
	async listByDocumento(
		@Param('documentoId', new ParseUUIDPipe({ version: '4' })) documentoId: string,
		@CurrentUser('sub') ownerUserId: string,
	): Promise<MetadatoDocumentoResponseDto[]> {
		const metadatos = await this.listMetadatosByDocumentoUseCase.execute(documentoId, ownerUserId);

		return metadatos.map((metadato) => this.toResponse(metadato));
	}

	@AuditAction({
		accion: 'REMOVE_METADATO_DOCUMENTO',
		entidad: 'DOCUMENTO',
		entidadIdParamKey: 'documentoId',
	})
	@RequireDocumentPermission(TipoPermisoDocumento.EDICION, {
		source: 'param',
		key: 'documentoId',
	})
	@Delete('documento/:documentoId/clave/:clave')
	async remove(
		@Param('documentoId', new ParseUUIDPipe({ version: '4' })) documentoId: string,
		@Param('clave') clave: string,
		@CurrentUser('sub') ownerUserId: string,
	): Promise<{ success: boolean }> {
		await this.removeMetadatoDocumentoUseCase.execute({
			documentoId,
			clave,
			ownerUserId,
		});

		return { success: true };
	}

	private toResponse(metadata: MetadatoDocumento): MetadatoDocumentoResponseDto {
		return {
			id: metadata.id,
			documentoId: metadata.documentoId,
			clave: metadata.clave,
			valor: metadata.valor,
		};
	}
}
