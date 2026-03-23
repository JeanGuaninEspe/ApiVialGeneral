import {
	BadRequestException,
	Body,
	Controller,
	Get,
	NotFoundException,
	Param,
	ParseUUIDPipe,
	Post,
} from '@nestjs/common';
import { CreateDocumentoUseCase } from '../../application/use-cases/create-documento.use-case';
import { GetDocumentoByIdUseCase } from '../../application/use-cases/get-documento-by-id.use-case';
import { ListMyDocumentosUseCase } from '../../application/use-cases/list-my-documentos.use-case';
import { AuditAction } from '../../../auditoria/infraestructure/decorators/audit-action.decorator';
import { RequireDocumentPermission } from '../../../permiso-documento/infraestructure/decorators/require-document-permission.decorator';
import { TipoPermisoDocumento } from '../../../permiso-documento/domain/models/permiso-documento.model';
import { Documento } from '../../domain/models/documento.model';
import { CreateDocumentoDto } from '../dtos/create-documento.dto';
import { DocumentoResponseDto } from '../dtos/documento-response.dto';
import { CurrentUser } from '../../../auth/infraestructure/decorators/current-user.decorator';

@Controller('documentos')
export class DocumentoController {
	constructor(
		private readonly createDocumentoUseCase: CreateDocumentoUseCase,
		private readonly getDocumentoByIdUseCase: GetDocumentoByIdUseCase,
		private readonly listMyDocumentosUseCase: ListMyDocumentosUseCase,
	) {}

	@AuditAction({
		accion: 'CREAR_DOCUMENTO',
		entidad: 'DOCUMENTO',
		entidadIdResponseKey: 'id',
	})
	@Post()
	async create(
		@Body() dto: CreateDocumentoDto,
		@CurrentUser('sub') userId: string,
	): Promise<DocumentoResponseDto> {
		try {
			const documento = await this.createDocumentoUseCase.execute({
				titulo: dto.titulo,
				descripcion: dto.descripcion,
				carpetaId: dto.carpetaId,
				propietarioId: userId,
			});

			return this.toResponse(documento);
		} catch (error) {
			if (error instanceof Error) {
				throw new BadRequestException(error.message);
			}

			throw error;
		}
	}

	@Get('mine')
	async findMine(@CurrentUser('sub') userId: string): Promise<DocumentoResponseDto[]> {
		const documents = await this.listMyDocumentosUseCase.execute(userId);
		return documents.map((documento) => this.toResponse(documento));
	}

	@RequireDocumentPermission(TipoPermisoDocumento.LECTURA, { source: 'param', key: 'id' })
	@Get(':id')
	async findById(
		@Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
	): Promise<DocumentoResponseDto> {
		const documento = await this.getDocumentoByIdUseCase.execute(id);

		if (!documento) {
			throw new NotFoundException('Documento no encontrado');
		}

		return this.toResponse(documento);
	}

	private toResponse(documento: Documento): DocumentoResponseDto {
		return {
			id: documento.id,
			titulo: documento.titulo,
			descripcion: documento.descripcion,
			estado: documento.estado,
			carpetaId: documento.carpetaId,
			propietarioId: documento.propietarioId,
			creadoEn: documento.creadoEn,
			actualizadoEn: documento.actualizadoEn,
		};
	}
}
