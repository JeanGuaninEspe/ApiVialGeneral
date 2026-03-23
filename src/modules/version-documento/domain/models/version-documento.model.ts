export type VersionDocumentoPrimitives = {
	id: string;
	documentoId: string;
	nombreArchivo: string;
	rutaArchivo: string;
	tipoMime: string;
	tamano: number;
	version: number;
	creadoEn: Date;
};

type CreateVersionDocumentoProps = {
	id: string;
	documentoId: string;
	nombreArchivo: string;
	rutaArchivo: string;
	tipoMime: string;
	tamano: number;
	version: number;
};

type RehydrateVersionDocumentoProps = VersionDocumentoPrimitives;

export class VersionDocumento {
	private constructor(private props: VersionDocumentoPrimitives) {}

	static create(props: CreateVersionDocumentoProps): VersionDocumento {
		return new VersionDocumento({
			id: VersionDocumento.ensureId(props.id),
			documentoId: VersionDocumento.ensureDocumentoId(props.documentoId),
			nombreArchivo: VersionDocumento.ensureNombreArchivo(props.nombreArchivo),
			rutaArchivo: VersionDocumento.ensureRutaArchivo(props.rutaArchivo),
			tipoMime: VersionDocumento.ensureTipoMime(props.tipoMime),
			tamano: VersionDocumento.ensureTamano(props.tamano),
			version: VersionDocumento.ensureVersion(props.version),
			creadoEn: new Date(),
		});
	}

	static rehydrate(props: RehydrateVersionDocumentoProps): VersionDocumento {
		return new VersionDocumento({
			id: VersionDocumento.ensureId(props.id),
			documentoId: VersionDocumento.ensureDocumentoId(props.documentoId),
			nombreArchivo: VersionDocumento.ensureNombreArchivo(props.nombreArchivo),
			rutaArchivo: VersionDocumento.ensureRutaArchivo(props.rutaArchivo),
			tipoMime: VersionDocumento.ensureTipoMime(props.tipoMime),
			tamano: VersionDocumento.ensureTamano(props.tamano),
			version: VersionDocumento.ensureVersion(props.version),
			creadoEn: VersionDocumento.ensureDate(props.creadoEn, 'creadoEn'),
		});
	}

	get id(): string {
		return this.props.id;
	}

	get documentoId(): string {
		return this.props.documentoId;
	}

	get nombreArchivo(): string {
		return this.props.nombreArchivo;
	}

	get rutaArchivo(): string {
		return this.props.rutaArchivo;
	}

	get tipoMime(): string {
		return this.props.tipoMime;
	}

	get tamano(): number {
		return this.props.tamano;
	}

	get version(): number {
		return this.props.version;
	}

	get creadoEn(): Date {
		return this.props.creadoEn;
	}

	toPrimitives(): VersionDocumentoPrimitives {
		return {
			...this.props,
		};
	}

	private static ensureId(id: string): string {
		const value = id?.trim();

		if (!value) {
			throw new Error('El id de la versión es requerido');
		}

		return value;
	}

	private static ensureDocumentoId(documentoId: string): string {
		const value = documentoId?.trim();

		if (!value) {
			throw new Error('El documentoId es requerido');
		}

		return value;
	}

	private static ensureNombreArchivo(nombreArchivo: string): string {
		const value = nombreArchivo?.trim();

		if (!value || value.length < 2) {
			throw new Error('El nombreArchivo debe tener al menos 2 caracteres');
		}

		return value;
	}

	private static ensureRutaArchivo(rutaArchivo: string): string {
		const value = rutaArchivo?.trim();

		if (!value) {
			throw new Error('La rutaArchivo es requerida');
		}

		return value;
	}

	private static ensureTipoMime(tipoMime: string): string {
		const value = tipoMime?.trim().toLowerCase();

		if (!value) {
			throw new Error('El tipoMime es requerido');
		}

		return value;
	}

	private static ensureTamano(tamano: number): number {
		if (!Number.isInteger(tamano) || tamano <= 0) {
			throw new Error('El tamaño del archivo debe ser un entero mayor a 0');
		}

		return tamano;
	}

	private static ensureVersion(version: number): number {
		if (!Number.isInteger(version) || version <= 0) {
			throw new Error('La versión debe ser un entero mayor a 0');
		}

		return version;
	}

	private static ensureDate(value: Date, fieldName: string): Date {
		if (!(value instanceof Date) || Number.isNaN(value.getTime())) {
			throw new Error(`${fieldName} no es una fecha válida`);
		}

		return value;
	}
}
