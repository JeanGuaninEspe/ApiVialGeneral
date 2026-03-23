import { DocumentoEstado } from '../../domain/models/documento.model';

export class DocumentoResponseDto {
	id!: string;
	titulo!: string;
	descripcion!: string | null;
	estado!: DocumentoEstado;
	carpetaId!: string | null;
	propietarioId!: string;
	creadoEn!: Date;
	actualizadoEn!: Date;
}
