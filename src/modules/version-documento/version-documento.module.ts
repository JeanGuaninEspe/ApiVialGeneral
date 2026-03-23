import { Module } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { CreateVersionDocumentoUseCase } from './application/use-cases/create-version-documento.use-case';
import { ListVersionesByDocumentoUseCase } from './application/use-cases/list-versiones-by-documento.use-case';
import { VERSION_DOCUMENTO_REPOSITORY } from './domain/interfaces/version-documento.interface';
import { VersionDocumentoController } from './infraestructure/controllers/version-documento.controller';
import { PrismaVersionDocumentoRepository } from './infraestructure/repositories/prisma-version-documento.repository';

@Module({
	controllers: [VersionDocumentoController],
	providers: [
		PrismaService,
		CreateVersionDocumentoUseCase,
		ListVersionesByDocumentoUseCase,
		{
			provide: VERSION_DOCUMENTO_REPOSITORY,
			useClass: PrismaVersionDocumentoRepository,
		},
	],
	exports: [CreateVersionDocumentoUseCase, ListVersionesByDocumentoUseCase],
})
export class VersionDocumentoModule {}
