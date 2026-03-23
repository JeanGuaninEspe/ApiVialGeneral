import { TipoPermisoDocumento } from '../../domain/models/permiso-documento.model';

export class PermisoDocumentoResponseDto {
	id!: string;
	documentoId!: string;
	usuarioId!: string;
	permiso!: TipoPermisoDocumento;
}
