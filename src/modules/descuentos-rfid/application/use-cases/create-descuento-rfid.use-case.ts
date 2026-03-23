import { Inject, Injectable } from '@nestjs/common';
import {
	DESCUENTO_RFID_REPOSITORY,
} from '../../domain/interfaces/descuento-rfid.interface';
import type { DescuentoRfidRepository } from '../../domain/interfaces/descuento-rfid.interface';
import { DescuentoRfid } from '../../domain/models/descuento-rfid.model';

export type CreateDescuentoRfidCommand = {
	apellidosYNombres: string;
	cedulaORuc: string;
	placa: string;
	documentoIngreso?: string | null;
	fecha?: Date | null;
	asunto: string;
	peaje: string;
	autorizacion: string;
	oficioAutorizacionNegacion: string;
	fechaAutorizacionNegacion: Date;
	vigencia: Date;
	observacion?: string | null;
	fechaActivacionSiryc?: Date | null;
	fechaVencimientoReal: Date;
	ultimaPasadaConDescuentoNoAutorizado?: string | null;
	correo?: string | null;
	telefono?: string | null;
	activo?: boolean | null;
};

@Injectable()
export class CreateDescuentoRfidUseCase {
	constructor(
		@Inject(DESCUENTO_RFID_REPOSITORY)
		private readonly descuentoRfidRepository: DescuentoRfidRepository,
	) {}

	async execute(command: CreateDescuentoRfidCommand): Promise<DescuentoRfid> {
		const descuentoRfid = DescuentoRfid.create({
			apellidosYNombres: command.apellidosYNombres,
			cedulaORuc: command.cedulaORuc,
			placa: command.placa,
			documentoIngreso: command.documentoIngreso ?? null,
			fecha: command.fecha ?? null,
			asunto: command.asunto,
			peaje: command.peaje,
			autorizacion: command.autorizacion,
			oficioAutorizacionNegacion: command.oficioAutorizacionNegacion,
			fechaAutorizacionNegacion: command.fechaAutorizacionNegacion,
			vigencia: command.vigencia,
			observacion: command.observacion ?? null,
			fechaActivacionSiryc: command.fechaActivacionSiryc ?? null,
			fechaVencimientoReal: command.fechaVencimientoReal,
			ultimaPasadaConDescuentoNoAutorizado:
				command.ultimaPasadaConDescuentoNoAutorizado ?? null,
			correo: command.correo ?? null,
			telefono: command.telefono ?? null,
			activo: command.activo ?? null,
		});

		return this.descuentoRfidRepository.create(descuentoRfid);
	}
}