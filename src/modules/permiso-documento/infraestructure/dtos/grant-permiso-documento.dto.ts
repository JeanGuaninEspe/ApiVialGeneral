import { IsEnum, IsUUID } from 'class-validator';
import { TipoPermisoDocumento } from '../../domain/models/permiso-documento.model';

export class GrantPermisoDocumentoDto {
	@IsUUID()
	documentoId!: string;

	@IsUUID()
	usuarioId!: string;

	@IsEnum(TipoPermisoDocumento)
	permiso!: TipoPermisoDocumento;
}
