import { DescuentoRfid } from '../models/descuento-rfid.model';

export const DESCUENTO_RFID_REPOSITORY = Symbol('DESCUENTO_RFID_REPOSITORY');

export type UpdateDescuentoRfidData = {
	apellidosYNombres?: string;
	cedulaORuc?: string;
	placa?: string;
	documentoIngreso?: string | null;
	fecha?: Date | null;
	asunto?: string;
	peaje?: string;
	autorizacion?: string;
	oficioAutorizacionNegacion?: string;
	fechaAutorizacionNegacion?: Date;
	vigencia?: Date;
	observacion?: string | null;
	fechaActivacionSiryc?: Date | null;
	fechaVencimientoReal?: Date;
	ultimaPasadaConDescuentoNoAutorizado?: string | null;
	correo?: string | null;
	telefono?: string | null;
	activo?: boolean | null;
};

export type VigenciaAlertAction =
	| 'ALERTA_VIGENCIA_3_MESES'
	| 'ALERTA_VIGENCIA_1_MES'
	| 'ALERTA_VIGENCIA_3_DIAS';

export interface DescuentoRfidRepository {
	create(descuentoRfid: DescuentoRfid): Promise<DescuentoRfid>;
	findById(id: number): Promise<DescuentoRfid | null>;
	findMany(): Promise<DescuentoRfid[]>;
	update(id: number, data: UpdateDescuentoRfidData): Promise<DescuentoRfid | null>;
	findManyExpiringBefore(date: Date): Promise<DescuentoRfid[]>;
	hasAlertBeenSent(id: number, action: VigenciaAlertAction): Promise<boolean>;
	findAlertActorUserId(): Promise<string | null>;
}