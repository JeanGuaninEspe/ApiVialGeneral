import { CanActivate, ExecutionContext, Injectable, Inject } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import {
	PERMISO_DOCUMENTO_REPOSITORY,
} from '../../domain/interfaces/permiso-documento.interface';
import type { PermisoDocumentoRepository } from '../../domain/interfaces/permiso-documento.interface';
import {
	DOCUMENT_PERMISSION_KEY,
	type DocumentPermissionMetadata,
} from '../decorators/require-document-permission.decorator';

@Injectable()
export class DocumentPermissionGuard implements CanActivate {
	constructor(
		private readonly reflector: Reflector,
		@Inject(PERMISO_DOCUMENTO_REPOSITORY)
		private readonly permisoDocumentoRepository: PermisoDocumentoRepository,
	) {}

	async canActivate(context: ExecutionContext): Promise<boolean> {
		const metadata = this.reflector.getAllAndOverride<DocumentPermissionMetadata>(
			DOCUMENT_PERMISSION_KEY,
			[context.getHandler(), context.getClass()],
		);

		if (!metadata) {
			return true;
		}

		const request = context.switchToHttp().getRequest<{
			params?: Record<string, string>;
			body?: Record<string, unknown>;
			user?: { sub?: string };
		}>();

		const userId = request.user?.sub;
		if (!userId) {
			return false;
		}

		const rawDocumentoId =
			metadata.source === 'param'
				? request.params?.[metadata.key]
				: request.body?.[metadata.key];

		if (typeof rawDocumentoId !== 'string' || rawDocumentoId.trim().length === 0) {
			return false;
		}

		return this.permisoDocumentoRepository.hasRequiredAccess(
			rawDocumentoId,
			userId,
			metadata.permiso,
		);
	}
}
