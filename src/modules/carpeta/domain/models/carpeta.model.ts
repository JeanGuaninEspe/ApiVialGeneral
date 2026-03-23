export type CarpetaPrimitives = {
	id: string;
	nombre: string;
	padreId: string | null;
	creadoEn: Date;
};

type CreateCarpetaProps = {
	id: string;
	nombre: string;
	padreId?: string | null;
};

type RehydrateCarpetaProps = CarpetaPrimitives;

export class Carpeta {
	private constructor(private props: CarpetaPrimitives) {}

	static create(props: CreateCarpetaProps): Carpeta {
		return new Carpeta({
			id: Carpeta.ensureId(props.id),
			nombre: Carpeta.ensureNombre(props.nombre),
			padreId: Carpeta.ensureParentId(props.padreId),
			creadoEn: new Date(),
		});
	}

	static rehydrate(props: RehydrateCarpetaProps): Carpeta {
		return new Carpeta({
			id: Carpeta.ensureId(props.id),
			nombre: Carpeta.ensureNombre(props.nombre),
			padreId: Carpeta.ensureParentId(props.padreId),
			creadoEn: Carpeta.ensureDate(props.creadoEn, 'creadoEn'),
		});
	}

	get id(): string {
		return this.props.id;
	}

	get nombre(): string {
		return this.props.nombre;
	}

	get padreId(): string | null {
		return this.props.padreId;
	}

	get creadoEn(): Date {
		return this.props.creadoEn;
	}

	toPrimitives(): CarpetaPrimitives {
		return {
			...this.props,
		};
	}

	private static ensureId(id: string): string {
		const value = id?.trim();

		if (!value) {
			throw new Error('El id de la carpeta es requerido');
		}

		return value;
	}

	private static ensureNombre(nombre: string): string {
		const value = nombre?.trim();

		if (!value || value.length < 2) {
			throw new Error('El nombre de la carpeta debe tener al menos 2 caracteres');
		}

		return value;
	}

	private static ensureParentId(padreId?: string | null): string | null {
		if (!padreId) {
			return null;
		}

		const value = padreId.trim();
		if (!value) {
			return null;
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
