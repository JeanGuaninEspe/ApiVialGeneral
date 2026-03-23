import { Auditoria } from '../models/auditoria.model';

export const AUDITORIA_REPOSITORY = Symbol('AUDITORIA_REPOSITORY');

export interface AuditoriaRepository {
	create(auditoria: Auditoria): Promise<Auditoria>;
	findManyByUsuarioId(usuarioId: string): Promise<Auditoria[]>;
	findManyByEntidad(entidad: string, entidadId: string): Promise<Auditoria[]>;
}
