import { MetadatoDocumento } from '../models/metadato-documento.model';

export const METADATO_DOCUMENTO_REPOSITORY = Symbol('METADATO_DOCUMENTO_REPOSITORY');

export interface MetadatoDocumentoRepository {
	upsert(metadatoDocumento: MetadatoDocumento): Promise<MetadatoDocumento>;
	findManyByDocumentoId(documentoId: string): Promise<MetadatoDocumento[]>;
	deleteByDocumentoAndClave(documentoId: string, clave: string): Promise<void>;
	isDocumentoOwnedByUser(documentoId: string, userId: string): Promise<boolean>;
}
