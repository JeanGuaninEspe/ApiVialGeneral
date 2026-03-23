import { SetMetadata } from '@nestjs/common';

export const AUDIT_ACTION_KEY = 'audit_action';

export type AuditActionMetadata = {
	accion: string;
	entidad: string;
	entidadIdParamKey?: string;
	entidadIdBodyKey?: string;
	entidadIdResponseKey?: string;
};

export const AuditAction = (metadata: AuditActionMetadata) =>
	SetMetadata(AUDIT_ACTION_KEY, metadata);
