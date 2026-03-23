import {
	BadRequestException,
	Body,
	Controller,
	Get,
	Param,
	ParseUUIDPipe,
	Post,
} from '@nestjs/common';
import { CreateVersionDocumentoUseCase } from '../../application/use-cases/create-version-documento.use-case';
import { ListVersionesByDocumentoUseCase } from '../../application/use-cases/list-versiones-by-documento.use-case';
import { AuditAction } from '../../../auditoria/infraestructure/decorators/audit-action.decorator';
import { RequireDocumentPermission } from '../../../permiso-documento/infraestructure/decorators/require-document-permission.decorator';
import { TipoPermisoDocumento } from '../../../permiso-documento/domain/models/permiso-documento.model';
import { VersionDocumento } from '../../domain/models/version-documento.model';
import { CurrentUser } from '../../../auth/infraestructure/decorators/current-user.decorator';
import { CreateVersionDocumentoDto } from '../dtos/create-version-documento.dto';
import { VersionDocumentoResponseDto } from '../dtos/version-documento-response.dto';

@Controller('versiones-documento')
export class VersionDocumentoController {
	constructor(
		private readonly createVersionDocumentoUseCase: CreateVersionDocumentoUseCase,
		private readonly listVersionesByDocumentoUseCase: ListVersionesByDocumentoUseCase,
	) {}

	@AuditAction({
		accion: 'CREAR_VERSION_DOCUMENTO',
		entidad: 'VERSION_DOCUMENTO',
		entidadIdResponseKey: 'id',
	})
	@RequireDocumentPermission(TipoPermisoDocumento.EDICION, {
		source: 'body',
		key: 'documentoId',
	})
	@Post()
	async create(
		@Body() dto: CreateVersionDocumentoDto,
		@CurrentUser('sub') userId: string,
	): Promise<VersionDocumentoResponseDto> {
		try {
			const versionDocumento = await this.createVersionDocumentoUseCase.execute({
				documentoId: dto.documentoId,
				nombreArchivo: dto.nombreArchivo,
				rutaArchivo: dto.rutaArchivo,
				tipoMime: dto.tipoMime,
				tamano: dto.tamano,
				userId,
			});

			return this.toResponse(versionDocumento);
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
	async findByDocumentoId(
		@Param('documentoId', new ParseUUIDPipe({ version: '4' })) documentoId: string,
		@CurrentUser('sub') userId: string,
	): Promise<VersionDocumentoResponseDto[]> {
		const versions = await this.listVersionesByDocumentoUseCase.execute(documentoId, userId);

		return versions.map((version) => this.toResponse(version));
	}

	private toResponse(versionDocumento: VersionDocumento): VersionDocumentoResponseDto {
		return {
			id: versionDocumento.id,
			documentoId: versionDocumento.documentoId,
			nombreArchivo: versionDocumento.nombreArchivo,
			rutaArchivo: versionDocumento.rutaArchivo,
			tipoMime: versionDocumento.tipoMime,
			tamano: versionDocumento.tamano,
			version: versionDocumento.version,
			creadoEn: versionDocumento.creadoEn,
		};
	}
}
