export enum DocumentoEstado {
	BORRADOR = 'BORRADOR',
}

export type DocumentoPrimitives = {
	id: string;
	titulo: string;
	descripcion: string | null;
	estado: DocumentoEstado;
	carpetaId: string | null;
	propietarioId: string;
	creadoEn: Date;
	actualizadoEn: Date;
};

type CreateDocumentoProps = {
	id: string;
	titulo: string;
	descripcion?: string | null;
	carpetaId?: string | null;
	propietarioId: string;
};

type RehydrateDocumentoProps = DocumentoPrimitives;

export class Documento {
	private constructor(private props: DocumentoPrimitives) {}

	static create(props: CreateDocumentoProps): Documento {
		const now = new Date();

		return new Documento({
			id: Documento.ensureId(props.id),
			titulo: Documento.ensureTitulo(props.titulo),
			descripcion: Documento.ensureDescripcion(props.descripcion),
			estado: DocumentoEstado.BORRADOR,
			carpetaId: Documento.ensureCarpetaId(props.carpetaId),
			propietarioId: Documento.ensurePropietarioId(props.propietarioId),
			creadoEn: now,
			actualizadoEn: now,
		});
	}

	static rehydrate(props: RehydrateDocumentoProps): Documento {
		const creadoEn = Documento.ensureDate(props.creadoEn, 'creadoEn');
		const actualizadoEn = Documento.ensureDate(props.actualizadoEn, 'actualizadoEn');

		if (actualizadoEn.getTime() < creadoEn.getTime()) {
			throw new Error('actualizadoEn no puede ser menor que creadoEn');
		}

		return new Documento({
			id: Documento.ensureId(props.id),
			titulo: Documento.ensureTitulo(props.titulo),
			descripcion: Documento.ensureDescripcion(props.descripcion),
			estado: Documento.ensureEstado(props.estado),
			carpetaId: Documento.ensureCarpetaId(props.carpetaId),
			propietarioId: Documento.ensurePropietarioId(props.propietarioId),
			creadoEn,
			actualizadoEn,
		});
	}

	get id(): string {
		return this.props.id;
	}

	get titulo(): string {
		return this.props.titulo;
	}

	get descripcion(): string | null {
		return this.props.descripcion;
	}

	get estado(): DocumentoEstado {
		return this.props.estado;
	}

	get carpetaId(): string | null {
		return this.props.carpetaId;
	}

	get propietarioId(): string {
		return this.props.propietarioId;
	}

	get creadoEn(): Date {
		return this.props.creadoEn;
	}

	get actualizadoEn(): Date {
		return this.props.actualizadoEn;
	}

	toPrimitives(): DocumentoPrimitives {
		return {
			...this.props,
		};
	}

	private static ensureId(id: string): string {
		const value = id?.trim();

		if (!value) {
			throw new Error('El id del documento es requerido');
		}

		return value;
	}

	private static ensureTitulo(titulo: string): string {
		const value = titulo?.trim();

		if (!value || value.length < 2) {
			throw new Error('El título del documento debe tener al menos 2 caracteres');
		}

		return value;
	}

	private static ensureDescripcion(descripcion?: string | null): string | null {
		if (!descripcion) {
			return null;
		}

		const value = descripcion.trim();
		return value.length > 0 ? value : null;
	}

	private static ensureEstado(estado: DocumentoEstado): DocumentoEstado {
		if (!Object.values(DocumentoEstado).includes(estado)) {
			throw new Error('El estado del documento no es válido');
		}

		return estado;
	}

	private static ensureCarpetaId(carpetaId?: string | null): string | null {
		if (!carpetaId) {
			return null;
		}

		const value = carpetaId.trim();
		return value.length > 0 ? value : null;
	}

	private static ensurePropietarioId(propietarioId: string): string {
		const value = propietarioId?.trim();

		if (!value) {
			throw new Error('El propietario del documento es requerido');
		}

		return value;
	}

	private static ensureDate(value: Date, fieldName: string): Date {
		if (!(value instanceof Date) || Number.isNaN(value.getTime())) {
			throw new Error(`${fieldName} no es una fecha válida`);
		}

		return value;
	}
}
