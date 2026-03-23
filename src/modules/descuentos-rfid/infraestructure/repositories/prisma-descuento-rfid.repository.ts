import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../prisma.service';
import type {
	DescuentoRfidRepository,
	UpdateDescuentoRfidData,
	VigenciaAlertAction,
} from '../../domain/interfaces/descuento-rfid.interface';
import { DescuentoRfid } from '../../domain/models/descuento-rfid.model';

@Injectable()
export class PrismaDescuentoRfidRepository implements DescuentoRfidRepository {
	constructor(private readonly prismaService: PrismaService) {}

	async create(descuentoRfid: DescuentoRfid): Promise<DescuentoRfid> {
		const data = descuentoRfid.toPrimitives();

		const created = await this.prismaService.descuentos_RFID.create({
			data: {
				APELLIDOS_Y_NOMBRES: data.apellidosYNombres,
				C_DULA_O_RUC: data.cedulaORuc,
				PLACA: data.placa,
				DOCUMENTO_INGRESO: data.documentoIngreso,
				FECHA: data.fecha,
				ASUNTO: data.asunto,
				PEAJE: data.peaje,
				AUTORIZACION: data.autorizacion,
				OFICIO_AUTORIZACI_N_NEGACI_N: data.oficioAutorizacionNegacion,
				FECHA_AUTORIZACI_N_NEGACI_N: data.fechaAutorizacionNegacion,
				VIGENCIA: data.vigencia,
				OBSERVACION: data.observacion,
				FECHA_ACTIVACION_SIRYC: data.fechaActivacionSiryc,
				FECHA_VENCIMIENTO_REAL: data.fechaVencimientoReal,
				ULTIMA_PASADA_CON_DESCUENTO_NO_AUTORIZADO:
					data.ultimaPasadaConDescuentoNoAutorizado,
				CORREO: data.correo,
				TELEFONO: data.telefono,
				ACTIVO: data.activo,
			},
		});

		return this.toDomain(created);
	}

	async findById(id: number): Promise<DescuentoRfid | null> {
		const found = await this.prismaService.descuentos_RFID.findUnique({
			where: {
				ID: id,
			},
		});

		if (!found) {
			return null;
		}

		return this.toDomain(found);
	}

	async findMany(): Promise<DescuentoRfid[]> {
		const rows = await this.prismaService.descuentos_RFID.findMany({
			orderBy: {
				ID: 'desc',
			},
		});

		return rows.map((row) => this.toDomain(row));
	}

	async findManyExpiringBefore(date: Date): Promise<DescuentoRfid[]> {
		const startOfToday = new Date();
		startOfToday.setHours(0, 0, 0, 0);

		const rows = await this.prismaService.descuentos_RFID.findMany({
			where: {
				VIGENCIA: {
					gte: startOfToday,
					lte: date,
				},
				OR: [{ ACTIVO: true }, { ACTIVO: null }],
			},
			orderBy: {
				VIGENCIA: 'asc',
			},
		});

		return rows.map((row) => this.toDomain(row));
	}

	async hasAlertBeenSent(id: number, action: VigenciaAlertAction): Promise<boolean> {
		const found = await this.prismaService.auditoria.findFirst({
			where: {
				accion: action,
				entidad: 'DESCUENTO_RFID',
				entidadId: String(id),
			},
			select: {
				id: true,
			},
		});

		return Boolean(found);
	}

	async findAlertActorUserId(): Promise<string | null> {
		const adminUser = await this.prismaService.usuario.findFirst({
			where: {
				rol: 'ADMIN',
				activo: true,
			},
			orderBy: {
				creadoEn: 'asc',
			},
			select: {
				id: true,
			},
		});

		return adminUser?.id ?? null;
	}

	async update(id: number, data: UpdateDescuentoRfidData): Promise<DescuentoRfid | null> {
		const found = await this.prismaService.descuentos_RFID.findUnique({
			where: {
				ID: id,
			},
		});

		if (!found) {
			return null;
		}

		const updated = await this.prismaService.descuentos_RFID.update({
			where: {
				ID: id,
			},
			data: {
				APELLIDOS_Y_NOMBRES: data.apellidosYNombres,
				C_DULA_O_RUC: data.cedulaORuc,
				PLACA: data.placa,
				DOCUMENTO_INGRESO: data.documentoIngreso,
				FECHA: data.fecha,
				ASUNTO: data.asunto,
				PEAJE: data.peaje,
				AUTORIZACION: data.autorizacion,
				OFICIO_AUTORIZACI_N_NEGACI_N: data.oficioAutorizacionNegacion,
				FECHA_AUTORIZACI_N_NEGACI_N: data.fechaAutorizacionNegacion,
				VIGENCIA: data.vigencia,
				OBSERVACION: data.observacion,
				FECHA_ACTIVACION_SIRYC: data.fechaActivacionSiryc,
				FECHA_VENCIMIENTO_REAL: data.fechaVencimientoReal,
				ULTIMA_PASADA_CON_DESCUENTO_NO_AUTORIZADO:
					data.ultimaPasadaConDescuentoNoAutorizado,
				CORREO: data.correo,
				TELEFONO: data.telefono,
				ACTIVO: data.activo,
			},
		});

		return this.toDomain(updated);
	}

	private toDomain(data: {
		ID: number;
		APELLIDOS_Y_NOMBRES: string;
		C_DULA_O_RUC: string;
		PLACA: string;
		DOCUMENTO_INGRESO: string | null;
		FECHA: Date | null;
		ASUNTO: string;
		PEAJE: string;
		AUTORIZACION: string;
		OFICIO_AUTORIZACI_N_NEGACI_N: string;
		FECHA_AUTORIZACI_N_NEGACI_N: Date;
		VIGENCIA: Date;
		OBSERVACION: string | null;
		FECHA_ACTIVACION_SIRYC: Date | null;
		FECHA_VENCIMIENTO_REAL: Date;
		ULTIMA_PASADA_CON_DESCUENTO_NO_AUTORIZADO: string | null;
		CORREO: string | null;
		TELEFONO: string | null;
		ACTIVO: boolean | null;
	}): DescuentoRfid {
		return DescuentoRfid.rehydrate({
			id: data.ID,
			apellidosYNombres: data.APELLIDOS_Y_NOMBRES,
			cedulaORuc: data.C_DULA_O_RUC,
			placa: data.PLACA,
			documentoIngreso: data.DOCUMENTO_INGRESO,
			fecha: data.FECHA,
			asunto: data.ASUNTO,
			peaje: data.PEAJE,
			autorizacion: data.AUTORIZACION,
			oficioAutorizacionNegacion: data.OFICIO_AUTORIZACI_N_NEGACI_N,
			fechaAutorizacionNegacion: data.FECHA_AUTORIZACI_N_NEGACI_N,
			vigencia: data.VIGENCIA,
			observacion: data.OBSERVACION,
			fechaActivacionSiryc: data.FECHA_ACTIVACION_SIRYC,
			fechaVencimientoReal: data.FECHA_VENCIMIENTO_REAL,
			ultimaPasadaConDescuentoNoAutorizado:
				data.ULTIMA_PASADA_CON_DESCUENTO_NO_AUTORIZADO,
			correo: data.CORREO,
			telefono: data.TELEFONO,
			activo: data.ACTIVO,
		});
	}
}