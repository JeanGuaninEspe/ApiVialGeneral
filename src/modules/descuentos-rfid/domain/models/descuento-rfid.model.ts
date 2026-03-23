export type DescuentoRfidPrimitives = {
	id: number;
	apellidosYNombres: string;
	cedulaORuc: string;
	placa: string;
	documentoIngreso: string | null;
	fecha: Date | null;
	asunto: string;
	peaje: string;
	autorizacion: string;
	oficioAutorizacionNegacion: string;
	fechaAutorizacionNegacion: Date;
	vigencia: Date;
	observacion: string | null;
	fechaActivacionSiryc: Date | null;
	fechaVencimientoReal: Date;
	ultimaPasadaConDescuentoNoAutorizado: string | null;
	correo: string | null;
	telefono: string | null;
	activo: boolean | null;
};

type CreateDescuentoRfidProps = Omit<DescuentoRfidPrimitives, 'id'>;

type RehydrateDescuentoRfidProps = DescuentoRfidPrimitives;

export class DescuentoRfid {
	private constructor(private readonly props: DescuentoRfidPrimitives) {}

	static create(props: CreateDescuentoRfidProps): DescuentoRfid {
		return new DescuentoRfid({
			id: 0,
			apellidosYNombres: DescuentoRfid.ensureRequiredString(
				props.apellidosYNombres,
				'apellidosYNombres',
			),
			cedulaORuc: DescuentoRfid.ensureRequiredString(props.cedulaORuc, 'cedulaORuc'),
			placa: DescuentoRfid.ensureRequiredString(props.placa, 'placa'),
			documentoIngreso: DescuentoRfid.ensureNullableString(props.documentoIngreso),
			fecha: DescuentoRfid.ensureNullableDate(props.fecha, 'fecha'),
			asunto: DescuentoRfid.ensureRequiredString(props.asunto, 'asunto'),
			peaje: DescuentoRfid.ensureRequiredString(props.peaje, 'peaje'),
			autorizacion: DescuentoRfid.ensureRequiredString(props.autorizacion, 'autorizacion'),
			oficioAutorizacionNegacion: DescuentoRfid.ensureRequiredString(
				props.oficioAutorizacionNegacion,
				'oficioAutorizacionNegacion',
			),
			fechaAutorizacionNegacion: DescuentoRfid.ensureDate(
				props.fechaAutorizacionNegacion,
				'fechaAutorizacionNegacion',
			),
			vigencia: DescuentoRfid.ensureDate(props.vigencia, 'vigencia'),
			observacion: DescuentoRfid.ensureNullableString(props.observacion),
			fechaActivacionSiryc: DescuentoRfid.ensureNullableDate(
				props.fechaActivacionSiryc,
				'fechaActivacionSiryc',
			),
			fechaVencimientoReal: DescuentoRfid.ensureDate(
				props.fechaVencimientoReal,
				'fechaVencimientoReal',
			),
			ultimaPasadaConDescuentoNoAutorizado: DescuentoRfid.ensureNullableString(
				props.ultimaPasadaConDescuentoNoAutorizado,
			),
			correo: DescuentoRfid.ensureNullableString(props.correo),
			telefono: DescuentoRfid.ensureNullableString(props.telefono),
			activo: DescuentoRfid.ensureNullableBoolean(props.activo),
		});
	}

	static rehydrate(props: RehydrateDescuentoRfidProps): DescuentoRfid {
		return new DescuentoRfid({
			id: DescuentoRfid.ensureId(props.id),
			apellidosYNombres: DescuentoRfid.ensureRequiredString(
				props.apellidosYNombres,
				'apellidosYNombres',
			),
			cedulaORuc: DescuentoRfid.ensureRequiredString(props.cedulaORuc, 'cedulaORuc'),
			placa: DescuentoRfid.ensureRequiredString(props.placa, 'placa'),
			documentoIngreso: DescuentoRfid.ensureNullableString(props.documentoIngreso),
			fecha: DescuentoRfid.ensureNullableDate(props.fecha, 'fecha'),
			asunto: DescuentoRfid.ensureRequiredString(props.asunto, 'asunto'),
			peaje: DescuentoRfid.ensureRequiredString(props.peaje, 'peaje'),
			autorizacion: DescuentoRfid.ensureRequiredString(props.autorizacion, 'autorizacion'),
			oficioAutorizacionNegacion: DescuentoRfid.ensureRequiredString(
				props.oficioAutorizacionNegacion,
				'oficioAutorizacionNegacion',
			),
			fechaAutorizacionNegacion: DescuentoRfid.ensureDate(
				props.fechaAutorizacionNegacion,
				'fechaAutorizacionNegacion',
			),
			vigencia: DescuentoRfid.ensureDate(props.vigencia, 'vigencia'),
			observacion: DescuentoRfid.ensureNullableString(props.observacion),
			fechaActivacionSiryc: DescuentoRfid.ensureNullableDate(
				props.fechaActivacionSiryc,
				'fechaActivacionSiryc',
			),
			fechaVencimientoReal: DescuentoRfid.ensureDate(
				props.fechaVencimientoReal,
				'fechaVencimientoReal',
			),
			ultimaPasadaConDescuentoNoAutorizado: DescuentoRfid.ensureNullableString(
				props.ultimaPasadaConDescuentoNoAutorizado,
			),
			correo: DescuentoRfid.ensureNullableString(props.correo),
			telefono: DescuentoRfid.ensureNullableString(props.telefono),
			activo: DescuentoRfid.ensureNullableBoolean(props.activo),
		});
	}

	get id(): number {
		return this.props.id;
	}

	get apellidosYNombres(): string {
		return this.props.apellidosYNombres;
	}

	get cedulaORuc(): string {
		return this.props.cedulaORuc;
	}

	get placa(): string {
		return this.props.placa;
	}

	get documentoIngreso(): string | null {
		return this.props.documentoIngreso;
	}

	get fecha(): Date | null {
		return this.props.fecha;
	}

	get asunto(): string {
		return this.props.asunto;
	}

	get peaje(): string {
		return this.props.peaje;
	}

	get autorizacion(): string {
		return this.props.autorizacion;
	}

	get oficioAutorizacionNegacion(): string {
		return this.props.oficioAutorizacionNegacion;
	}

	get fechaAutorizacionNegacion(): Date {
		return this.props.fechaAutorizacionNegacion;
	}

	get vigencia(): Date {
		return this.props.vigencia;
	}

	get observacion(): string | null {
		return this.props.observacion;
	}

	get fechaActivacionSiryc(): Date | null {
		return this.props.fechaActivacionSiryc;
	}

	get fechaVencimientoReal(): Date {
		return this.props.fechaVencimientoReal;
	}

	get ultimaPasadaConDescuentoNoAutorizado(): string | null {
		return this.props.ultimaPasadaConDescuentoNoAutorizado;
	}

	get correo(): string | null {
		return this.props.correo;
	}

	get telefono(): string | null {
		return this.props.telefono;
	}

	get activo(): boolean | null {
		return this.props.activo;
	}

	toPrimitives(): DescuentoRfidPrimitives {
		return {
			...this.props,
		};
	}

	private static ensureId(id: number): number {
		if (!Number.isInteger(id) || id <= 0) {
			throw new Error('id inválido');
		}

		return id;
	}

	private static ensureRequiredString(value: string, fieldName: string): string {
		const normalized = value?.trim();

		if (!normalized) {
			throw new Error(`${fieldName} es requerido`);
		}

		return normalized;
	}

	private static ensureNullableString(value: string | null): string | null {
		if (!value) {
			return null;
		}

		const normalized = value.trim();
		return normalized || null;
	}

	private static ensureDate(value: Date, fieldName: string): Date {
		if (!(value instanceof Date) || Number.isNaN(value.getTime())) {
			throw new Error(`${fieldName} no es una fecha válida`);
		}

		return value;
	}

	private static ensureNullableDate(value: Date | null, fieldName: string): Date | null {
		if (!value) {
			return null;
		}

		return DescuentoRfid.ensureDate(value, fieldName);
	}

	private static ensureNullableBoolean(value: boolean | null): boolean | null {
		if (value === null || value === undefined) {
			return null;
		}

		return Boolean(value);
	}
}