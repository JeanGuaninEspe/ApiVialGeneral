export type AuditoriaPrimitives = {
	id: string;
	accion: string;
	entidad: string;
	entidadId: string;
	usuarioId: string;
	creadoEn: Date;
};

type CreateAuditoriaProps = {
	id: string;
	accion: string;
	entidad: string;
	entidadId: string;
	usuarioId: string;
};

type RehydrateAuditoriaProps = AuditoriaPrimitives;

export class Auditoria {
	private constructor(private props: AuditoriaPrimitives) {}

	static create(props: CreateAuditoriaProps): Auditoria {
		return new Auditoria({
			id: Auditoria.ensureId(props.id),
			accion: Auditoria.ensureText(props.accion, 'accion'),
			entidad: Auditoria.ensureText(props.entidad, 'entidad'),
			entidadId: Auditoria.ensureText(props.entidadId, 'entidadId'),
			usuarioId: Auditoria.ensureText(props.usuarioId, 'usuarioId'),
			creadoEn: new Date(),
		});
	}

	static rehydrate(props: RehydrateAuditoriaProps): Auditoria {
		return new Auditoria({
			id: Auditoria.ensureId(props.id),
			accion: Auditoria.ensureText(props.accion, 'accion'),
			entidad: Auditoria.ensureText(props.entidad, 'entidad'),
			entidadId: Auditoria.ensureText(props.entidadId, 'entidadId'),
			usuarioId: Auditoria.ensureText(props.usuarioId, 'usuarioId'),
			creadoEn: Auditoria.ensureDate(props.creadoEn, 'creadoEn'),
		});
	}

	get id(): string {
		return this.props.id;
	}

	get accion(): string {
		return this.props.accion;
	}

	get entidad(): string {
		return this.props.entidad;
	}

	get entidadId(): string {
		return this.props.entidadId;
	}

	get usuarioId(): string {
		return this.props.usuarioId;
	}

	get creadoEn(): Date {
		return this.props.creadoEn;
	}

	toPrimitives(): AuditoriaPrimitives {
		return {
			...this.props,
		};
	}

	private static ensureId(id: string): string {
		const value = id?.trim();

		if (!value) {
			throw new Error('El id de auditoría es requerido');
		}

		return value;
	}

	private static ensureText(value: string, field: string): string {
		const normalized = value?.trim();

		if (!normalized) {
			throw new Error(`El campo ${field} es requerido`);
		}

		return normalized;
	}

	private static ensureDate(value: Date, fieldName: string): Date {
		if (!(value instanceof Date) || Number.isNaN(value.getTime())) {
			throw new Error(`${fieldName} no es una fecha válida`);
		}

		return value;
	}
}
