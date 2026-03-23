import {
	BadRequestException,
	Body,
	Controller,
	Get,
	NotFoundException,
	Param,
	ParseUUIDPipe,
	Post,
	Query,
} from '@nestjs/common';
import { CreateCarpetaUseCase } from '../../application/use-cases/create-carpeta.use-case';
import { GetCarpetaByIdUseCase } from '../../application/use-cases/get-carpeta-by-id.use-case';
import { ListCarpetasUseCase } from '../../application/use-cases/list-carpetas.use-case';
import { AuditAction } from '../../../auditoria/infraestructure/decorators/audit-action.decorator';
import { Carpeta } from '../../domain/models/carpeta.model';
import { CarpetaResponseDto } from '../dtos/carpeta-response.dto';
import { CreateCarpetaDto } from '../dtos/create-carpeta.dto';
import { ListCarpetasQueryDto } from '../dtos/list-carpetas-query.dto';

@Controller('carpetas')
export class CarpetaController {
	constructor(
		private readonly createCarpetaUseCase: CreateCarpetaUseCase,
		private readonly getCarpetaByIdUseCase: GetCarpetaByIdUseCase,
		private readonly listCarpetasUseCase: ListCarpetasUseCase,
	) {}

	@AuditAction({
		accion: 'CREAR_CARPETA',
		entidad: 'CARPETA',
		entidadIdResponseKey: 'id',
	})
	@Post()
	async create(@Body() dto: CreateCarpetaDto): Promise<CarpetaResponseDto> {
		try {
			const carpeta = await this.createCarpetaUseCase.execute({
				nombre: dto.nombre,
				padreId: dto.padreId,
			});

			return this.toResponse(carpeta);
		} catch (error) {
			if (error instanceof Error) {
				throw new BadRequestException(error.message);
			}

			throw error;
		}
	}

	@Get(':id')
	async findById(
		@Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
	): Promise<CarpetaResponseDto> {
		const carpeta = await this.getCarpetaByIdUseCase.execute(id);

		if (!carpeta) {
			throw new NotFoundException('Carpeta no encontrada');
		}

		return this.toResponse(carpeta);
	}

	@Get()
	async findAll(@Query() query: ListCarpetasQueryDto): Promise<CarpetaResponseDto[]> {
		const carpetas = await this.listCarpetasUseCase.execute(query.padreId ?? null);

		return carpetas.map((carpeta) => this.toResponse(carpeta));
	}

	private toResponse(carpeta: Carpeta): CarpetaResponseDto {
		return {
			id: carpeta.id,
			nombre: carpeta.nombre,
			padreId: carpeta.padreId,
			creadoEn: carpeta.creadoEn,
		};
	}
}
