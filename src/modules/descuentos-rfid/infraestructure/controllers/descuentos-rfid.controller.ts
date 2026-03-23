import {
	BadRequestException,
	Body,
	Controller,
	Get,
	NotFoundException,
	Param,
	Patch,
	ParseIntPipe,
	Post,
} from '@nestjs/common';
import { Roles } from '../../../auth/infraestructure/decorators/roles.decorator';
import { AuditAction } from '../../../auditoria/infraestructure/decorators/audit-action.decorator';
import { CreateDescuentoRfidUseCase } from '../../application/use-cases/create-descuento-rfid.use-case';
import { GetDescuentoRfidByIdUseCase } from '../../application/use-cases/get-descuento-rfid-by-id.use-case';
import { ListDescuentosRfidUseCase } from '../../application/use-cases/list-descuentos-rfid.use-case';
import { ProcessDescuentoRfidAlertsUseCase } from '../../application/use-cases/process-descuento-rfid-alerts.use-case';
import { UpdateDescuentoRfidUseCase } from '../../application/use-cases/update-descuento-rfid.use-case';
import { DescuentoRfid } from '../../domain/models/descuento-rfid.model';
import { UserRole } from '../../../users/domain/models/user.model';
import { CreateDescuentoRfidDto } from '../dtos/create-descuento-rfid.dto';
import { DescuentoRfidResponseDto } from '../dtos/descuento-rfid-response.dto';
import { ProcessDescuentoRfidAlertsDto } from '../dtos/process-descuento-rfid-alerts.dto';
import { UpdateDescuentoRfidDto } from '../dtos/update-descuento-rfid.dto';

@Controller('descuentos-rfid')
export class DescuentosRfidController {
	constructor(
		private readonly createDescuentoRfidUseCase: CreateDescuentoRfidUseCase,
		private readonly getDescuentoRfidByIdUseCase: GetDescuentoRfidByIdUseCase,
		private readonly listDescuentosRfidUseCase: ListDescuentosRfidUseCase,
		private readonly updateDescuentoRfidUseCase: UpdateDescuentoRfidUseCase,
		private readonly processDescuentoRfidAlertsUseCase: ProcessDescuentoRfidAlertsUseCase,
	) {}

	@Roles(UserRole.ADMIN)
	@Post('alerts/process')
	async processAlerts(
		@Body() dto: ProcessDescuentoRfidAlertsDto,
	): Promise<{ processed: number; sent: number; skipped: number }> {
		return this.processDescuentoRfidAlertsUseCase.execute({
			force: dto.force ?? false,
		});
	}

	@AuditAction({
		accion: 'CREAR_DESCUENTO_RFID',
		entidad: 'DESCUENTO_RFID',
		entidadIdResponseKey: 'id',
	})
	@Post()
	async create(@Body() dto: CreateDescuentoRfidDto): Promise<DescuentoRfidResponseDto> {
		try {
			const descuento = await this.createDescuentoRfidUseCase.execute({
				apellidosYNombres: dto.apellidosYNombres,
				cedulaORuc: dto.cedulaORuc,
				placa: dto.placa,
				documentoIngreso: dto.documentoIngreso,
				fecha: dto.fecha ? new Date(dto.fecha) : null,
				asunto: dto.asunto,
				peaje: dto.peaje,
				autorizacion: dto.autorizacion,
				oficioAutorizacionNegacion: dto.oficioAutorizacionNegacion,
				fechaAutorizacionNegacion: new Date(dto.fechaAutorizacionNegacion),
				vigencia: new Date(dto.vigencia),
				observacion: dto.observacion,
				fechaActivacionSiryc: dto.fechaActivacionSiryc
					? new Date(dto.fechaActivacionSiryc)
					: null,
				fechaVencimientoReal: new Date(dto.fechaVencimientoReal),
				ultimaPasadaConDescuentoNoAutorizado:
					dto.ultimaPasadaConDescuentoNoAutorizado,
				correo: dto.correo,
				telefono: dto.telefono,
				activo: dto.activo,
			});

			return this.toResponse(descuento);
		} catch (error) {
			if (error instanceof Error) {
				throw new BadRequestException(error.message);
			}

			throw error;
		}
	}

	@AuditAction({
		accion: 'ACTUALIZAR_DESCUENTO_RFID',
		entidad: 'DESCUENTO_RFID',
		entidadIdParamKey: 'id',
	})
	@Patch(':id')
	async update(
		@Param('id', ParseIntPipe) id: number,
		@Body() dto: UpdateDescuentoRfidDto,
	): Promise<DescuentoRfidResponseDto> {
		try {
			const descuento = await this.updateDescuentoRfidUseCase.execute({
				id,
				data: {
					apellidosYNombres: dto.apellidosYNombres,
					cedulaORuc: dto.cedulaORuc,
					placa: dto.placa,
					documentoIngreso: dto.documentoIngreso,
					fecha: dto.fecha ? new Date(dto.fecha) : undefined,
					asunto: dto.asunto,
					peaje: dto.peaje,
					autorizacion: dto.autorizacion,
					oficioAutorizacionNegacion: dto.oficioAutorizacionNegacion,
					fechaAutorizacionNegacion: dto.fechaAutorizacionNegacion
						? new Date(dto.fechaAutorizacionNegacion)
						: undefined,
					vigencia: dto.vigencia ? new Date(dto.vigencia) : undefined,
					observacion: dto.observacion,
					fechaActivacionSiryc: dto.fechaActivacionSiryc
						? new Date(dto.fechaActivacionSiryc)
						: undefined,
					fechaVencimientoReal: dto.fechaVencimientoReal
						? new Date(dto.fechaVencimientoReal)
						: undefined,
					ultimaPasadaConDescuentoNoAutorizado:
						dto.ultimaPasadaConDescuentoNoAutorizado,
					correo: dto.correo,
					telefono: dto.telefono,
					activo: dto.activo,
				},
			});

			if (!descuento) {
				throw new NotFoundException('Descuento RFID no encontrado');
			}

			return this.toResponse(descuento);
		} catch (error) {
			if (error instanceof NotFoundException) {
				throw error;
			}

			if (error instanceof Error) {
				throw new BadRequestException(error.message);
			}

			throw error;
		}
	}

	@Get(':id')
	async findById(@Param('id', ParseIntPipe) id: number): Promise<DescuentoRfidResponseDto> {
		const descuento = await this.getDescuentoRfidByIdUseCase.execute(id);

		if (!descuento) {
			throw new NotFoundException('Descuento RFID no encontrado');
		}

		return this.toResponse(descuento);
	}

	@Get()
	async findAll(): Promise<DescuentoRfidResponseDto[]> {
		const descuentos = await this.listDescuentosRfidUseCase.execute();
		return descuentos.map((descuento) => this.toResponse(descuento));
	}

	private toResponse(descuento: DescuentoRfid): DescuentoRfidResponseDto {
		return {
			id: descuento.id,
			apellidosYNombres: descuento.apellidosYNombres,
			cedulaORuc: descuento.cedulaORuc,
			placa: descuento.placa,
			documentoIngreso: descuento.documentoIngreso,
			fecha: descuento.fecha,
			asunto: descuento.asunto,
			peaje: descuento.peaje,
			autorizacion: descuento.autorizacion,
			oficioAutorizacionNegacion: descuento.oficioAutorizacionNegacion,
			fechaAutorizacionNegacion: descuento.fechaAutorizacionNegacion,
			vigencia: descuento.vigencia,
			observacion: descuento.observacion,
			fechaActivacionSiryc: descuento.fechaActivacionSiryc,
			fechaVencimientoReal: descuento.fechaVencimientoReal,
			ultimaPasadaConDescuentoNoAutorizado:
				descuento.ultimaPasadaConDescuentoNoAutorizado,
			correo: descuento.correo,
			telefono: descuento.telefono,
			activo: descuento.activo,
		};
	}
}