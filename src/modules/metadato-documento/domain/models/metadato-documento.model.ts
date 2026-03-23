export type MetadatoDocumentoPrimitives = {
	id: string;
	documentoId: string;
	clave: string;
	valor: string;
};

type CreateMetadatoDocumentoProps = {
	id: string;
	documentoId: string;
	clave: string;
	valor: string;
};

type RehydrateMetadatoDocumentoProps = MetadatoDocumentoPrimitives;

export class MetadatoDocumento {
	private constructor(private props: MetadatoDocumentoPrimitives) {}

	static create(props: CreateMetadatoDocumentoProps): MetadatoDocumento {
		return new MetadatoDocumento({
			id: MetadatoDocumento.ensureId(props.id),
			documentoId: MetadatoDocumento.ensureDocumentoId(props.documentoId),
			clave: MetadatoDocumento.ensureClave(props.clave),
			valor: MetadatoDocumento.ensureValor(props.valor),
		});
	}

	static rehydrate(props: RehydrateMetadatoDocumentoProps): MetadatoDocumento {
		return new MetadatoDocumento({
			id: MetadatoDocumento.ensureId(props.id),
			documentoId: MetadatoDocumento.ensureDocumentoId(props.documentoId),
			clave: MetadatoDocumento.ensureClave(props.clave),
			valor: MetadatoDocumento.ensureValor(props.valor),
		});
	}

	get id(): string {
		return this.props.id;
	}

	get documentoId(): string {
		return this.props.documentoId;
	}

	get clave(): string {
		return this.props.clave;
	}

	get valor(): string {
		return this.props.valor;
	}

	toPrimitives(): MetadatoDocumentoPrimitives {
		return {
			...this.props,
		};
	}

	private static ensureId(id: string): string {
		const value = id?.trim();

		if (!value) {
			throw new Error('El id del metadato es requerido');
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

	private static ensureClave(clave: string): string {
		const value = clave?.trim();

		if (!value || value.length < 2) {
			throw new Error('La clave debe tener al menos 2 caracteres');
		}

		return value;
	}

	private static ensureValor(valor: string): string {
		const value = valor?.trim();

		if (!value) {
			throw new Error('El valor del metadato es requerido');
		}

		return value;
	}
}
