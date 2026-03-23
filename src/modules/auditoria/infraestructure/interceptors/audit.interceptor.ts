import {
	CallHandler,
	ExecutionContext,
	Injectable,
	NestInterceptor,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable, mergeMap } from 'rxjs';
import { CreateAuditoriaUseCase } from '../../application/use-cases/create-auditoria.use-case';
import {
	AUDIT_ACTION_KEY,
	type AuditActionMetadata,
} from '../decorators/audit-action.decorator';

@Injectable()
export class AuditInterceptor implements NestInterceptor {
	constructor(
		private readonly reflector: Reflector,
		private readonly createAuditoriaUseCase: CreateAuditoriaUseCase,
	) {}

	intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
		const metadata = this.reflector.getAllAndOverride<AuditActionMetadata>(AUDIT_ACTION_KEY, [
			context.getHandler(),
			context.getClass(),
		]);

		if (!metadata) {
			return next.handle();
		}

		const request = context.switchToHttp().getRequest<{
			params?: Record<string, string>;
			body?: Record<string, unknown>;
			user?: { sub?: string };
		}>();

		return next.handle().pipe(
			mergeMap(async (responseBody) => {
				const userId = request.user?.sub;

				if (!userId) {
					return responseBody;
				}

				const entidadId = this.resolveEntidadId(metadata, request, responseBody);
				if (!entidadId) {
					return responseBody;
				}

				try {
					await this.createAuditoriaUseCase.execute({
						accion: metadata.accion,
						entidad: metadata.entidad,
						entidadId,
						usuarioId: userId,
					});
				} catch {
					// Non-blocking by design: business request should not fail on audit write errors.
				}

				return responseBody;
			}),
		);
	}

	private resolveEntidadId(
		metadata: AuditActionMetadata,
		request: {
			params?: Record<string, string>;
			body?: Record<string, unknown>;
		},
		responseBody: unknown,
	): string | null {
		if (metadata.entidadIdParamKey) {
			const value = request.params?.[metadata.entidadIdParamKey];
			if (value) {
				return value;
			}
		}

		if (metadata.entidadIdBodyKey) {
			const value = request.body?.[metadata.entidadIdBodyKey];
			if (typeof value === 'string' && value.trim().length > 0) {
				return value;
			}
		}

		if (metadata.entidadIdResponseKey && responseBody && typeof responseBody === 'object') {
			const value = (responseBody as Record<string, unknown>)[metadata.entidadIdResponseKey];
			if (typeof value === 'string' && value.trim().length > 0) {
				return value;
			}
		}

		return null;
	}
}
