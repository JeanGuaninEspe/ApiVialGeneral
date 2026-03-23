import { VersionDocumento } from '../models/version-documento.model';

export const VERSION_DOCUMENTO_REPOSITORY = Symbol('VERSION_DOCUMENTO_REPOSITORY');

export interface VersionDocumentoRepository {
	create(versionDocumento: VersionDocumento): Promise<VersionDocumento>;
	findManyByDocumentoId(documentoId: string): Promise<VersionDocumento[]>;
	getNextVersion(documentoId: string): Promise<number>;
	isOwnedByUser(documentoId: string, userId: string): Promise<boolean>;
}
