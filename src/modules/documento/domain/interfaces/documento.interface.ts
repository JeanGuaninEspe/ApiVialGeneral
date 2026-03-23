import { Documento } from '../models/documento.model';

export const DOCUMENTO_REPOSITORY = Symbol('DOCUMENTO_REPOSITORY');

export interface DocumentoRepository {
	create(documento: Documento): Promise<Documento>;
	findById(id: string): Promise<Documento | null>;
	findManyByPropietarioId(propietarioId: string): Promise<Documento[]>;
}
