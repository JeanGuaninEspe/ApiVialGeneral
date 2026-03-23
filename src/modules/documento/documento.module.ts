import { Module } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { CreateDocumentoUseCase } from './application/use-cases/create-documento.use-case';
import { GetDocumentoByIdUseCase } from './application/use-cases/get-documento-by-id.use-case';
import { ListMyDocumentosUseCase } from './application/use-cases/list-my-documentos.use-case';
import { DOCUMENTO_REPOSITORY } from './domain/interfaces/documento.interface';
import { DocumentoController } from './infraestructure/controllers/documento.controller';
import { PrismaDocumentoRepository } from './infraestructure/repositories/prisma-documento.repository';

@Module({
	controllers: [DocumentoController],
	providers: [
		PrismaService,
		CreateDocumentoUseCase,
		GetDocumentoByIdUseCase,
		ListMyDocumentosUseCase,
		{
			provide: DOCUMENTO_REPOSITORY,
			useClass: PrismaDocumentoRepository,
		},
	],
	exports: [CreateDocumentoUseCase, GetDocumentoByIdUseCase, ListMyDocumentosUseCase],
})
export class DocumentoModule {}
