import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { PrismaService } from '../../prisma.service';
import { GrantPermisoDocumentoUseCase } from './application/use-cases/grant-permiso-documento.use-case';
import { ListPermisosByDocumentoUseCase } from './application/use-cases/list-permisos-by-documento.use-case';
import { RevokePermisoDocumentoUseCase } from './application/use-cases/revoke-permiso-documento.use-case';
import { PERMISO_DOCUMENTO_REPOSITORY } from './domain/interfaces/permiso-documento.interface';
import { PermisoDocumentoController } from './infraestructure/controllers/permiso-documento.controller';
import { DocumentPermissionGuard } from './infraestructure/guards/document-permission.guard';
import { PrismaPermisoDocumentoRepository } from './infraestructure/repositories/prisma-permiso-documento.repository';

@Module({
	controllers: [PermisoDocumentoController],
	providers: [
		PrismaService,
		GrantPermisoDocumentoUseCase,
		ListPermisosByDocumentoUseCase,
		RevokePermisoDocumentoUseCase,
		{
			provide: PERMISO_DOCUMENTO_REPOSITORY,
			useClass: PrismaPermisoDocumentoRepository,
		},
		{
			provide: APP_GUARD,
			useClass: DocumentPermissionGuard,
		},
	],
	exports: [
		GrantPermisoDocumentoUseCase,
		ListPermisosByDocumentoUseCase,
		RevokePermisoDocumentoUseCase,
	],
})
export class PermisoDocumentoModule {}
