export class DescuentoRfidResponseDto {
	id!: number;
	apellidosYNombres!: string;
	cedulaORuc!: string;
	placa!: string;
	documentoIngreso!: string | null;
	fecha!: Date | null;
	asunto!: string;
	peaje!: string;
	autorizacion!: string;
	oficioAutorizacionNegacion!: string;
	fechaAutorizacionNegacion!: Date;
	vigencia!: Date;
	observacion!: string | null;
	fechaActivacionSiryc!: Date | null;
	fechaVencimientoReal!: Date;
	ultimaPasadaConDescuentoNoAutorizado!: string | null;
	correo!: string | null;
	telefono!: string | null;
	activo!: boolean | null;
}