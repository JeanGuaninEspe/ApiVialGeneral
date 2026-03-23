import { Carpeta } from '../models/carpeta.model';

export const CARPETA_REPOSITORY = Symbol('CARPETA_REPOSITORY');

export interface CarpetaRepository {
	create(carpeta: Carpeta): Promise<Carpeta>;
	findById(id: string): Promise<Carpeta | null>;
	findByParentId(parentId: string | null): Promise<Carpeta[]>;
}
