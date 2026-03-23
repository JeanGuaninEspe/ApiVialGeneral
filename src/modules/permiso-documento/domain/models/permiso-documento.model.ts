export enum TipoPermisoDocumento {
	LECTURA = 'LECTURA',
	EDICION = 'EDICION',
	ADMIN = 'ADMIN',
}

export type PermisoDocumentoPrimitives = {
	id: string;
	documentoId: string;
	usuarioId: string;
	permiso: TipoPermisoDocumento;
};

type CreatePermisoDocumentoProps = {
	id: string;
	documentoId: string;
	usuarioId: string;
	permiso: TipoPermisoDocumento;
};

type RehydratePermisoDocumentoProps = PermisoDocumentoPrimitives;

export class PermisoDocumento {
	private constructor(private props: PermisoDocumentoPrimitives) {}

	static create(props: CreatePermisoDocumentoProps): PermisoDocumento {
		return new PermisoDocumento({
			id: PermisoDocumento.ensureId(props.id),
			documentoId: PermisoDocumento.ensureDocumentoId(props.documentoId),
			usuarioId: PermisoDocumento.ensureUsuarioId(props.usuarioId),
			permiso: PermisoDocumento.ensurePermiso(props.permiso),
		});
	}

	static rehydrate(props: RehydratePermisoDocumentoProps): PermisoDocumento {
		return new PermisoDocumento({
			id: PermisoDocumento.ensureId(props.id),
			documentoId: PermisoDocumento.ensureDocumentoId(props.documentoId),
			usuarioId: PermisoDocumento.ensureUsuarioId(props.usuarioId),
			permiso: PermisoDocumento.ensurePermiso(props.permiso),
		});
	}

	get id(): string {
		return this.props.id;
	}

	get documentoId(): string {
		return this.props.documentoId;
	}

	get usuarioId(): string {
		return this.props.usuarioId;
	}

	get permiso(): TipoPermisoDocumento {
		return this.props.permiso;
	}

	toPrimitives(): PermisoDocumentoPrimitives {
		return {
			...this.props,
		};
	}

	private static ensureId(id: string): string {
		const value = id?.trim();

		if (!value) {
			throw new Error('El id del permiso es requerido');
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

	private static ensureUsuarioId(usuarioId: string): string {
		const value = usuarioId?.trim();

		if (!value) {
			throw new Error('El usuarioId es requerido');
		}

		return value;
	}

	private static ensurePermiso(permiso: TipoPermisoDocumento): TipoPermisoDocumento {
		if (!Object.values(TipoPermisoDocumento).includes(permiso)) {
			throw new Error('El permiso no es válido');
		}

		return permiso;
	}
}
