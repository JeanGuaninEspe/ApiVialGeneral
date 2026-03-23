import { PermisoDocumento } from '../models/permiso-documento.model';
import { TipoPermisoDocumento } from '../models/permiso-documento.model';

export const PERMISO_DOCUMENTO_REPOSITORY = Symbol('PERMISO_DOCUMENTO_REPOSITORY');

export interface PermisoDocumentoRepository {
	upsert(permisoDocumento: PermisoDocumento): Promise<PermisoDocumento>;
	findManyByDocumentoId(documentoId: string): Promise<PermisoDocumento[]>;
	deleteByDocumentoAndUsuario(documentoId: string, usuarioId: string): Promise<void>;
	isDocumentoOwnedByUser(documentoId: string, userId: string): Promise<boolean>;
	hasRequiredAccess(
		documentoId: string,
		userId: string,
		requiredPermiso: TipoPermisoDocumento,
	): Promise<boolean>;
}
