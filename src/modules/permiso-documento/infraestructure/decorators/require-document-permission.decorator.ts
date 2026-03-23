import { SetMetadata } from '@nestjs/common';
import { TipoPermisoDocumento } from '../../domain/models/permiso-documento.model';

export const DOCUMENT_PERMISSION_KEY = 'document_permission';

export type DocumentPermissionMetadata = {
	permiso: TipoPermisoDocumento;
	source: 'param' | 'body';
	key: string;
};

export const RequireDocumentPermission = (
	permiso: TipoPermisoDocumento,
	options: { source: 'param' | 'body'; key: string },
) =>
	SetMetadata(DOCUMENT_PERMISSION_KEY, {
		permiso,
		source: options.source,
		key: options.key,
	} satisfies DocumentPermissionMetadata);
