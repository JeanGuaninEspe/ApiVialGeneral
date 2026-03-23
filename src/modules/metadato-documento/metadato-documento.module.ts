import { Module } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { ListMetadatosByDocumentoUseCase } from './application/use-cases/list-metadatos-by-documento.use-case';
import { RemoveMetadatoDocumentoUseCase } from './application/use-cases/remove-metadato-documento.use-case';
import { SetMetadatoDocumentoUseCase } from './application/use-cases/set-metadato-documento.use-case';
import { METADATO_DOCUMENTO_REPOSITORY } from './domain/interfaces/metadato-documento.interface';
import { MetadatoDocumentoController } from './infraestructure/controllers/metadato-documento.controller';
import { PrismaMetadatoDocumentoRepository } from './infraestructure/repositories/prisma-metadato-documento.repository';

@Module({
	controllers: [MetadatoDocumentoController],
	providers: [
		PrismaService,
		SetMetadatoDocumentoUseCase,
		ListMetadatosByDocumentoUseCase,
		RemoveMetadatoDocumentoUseCase,
		{
			provide: METADATO_DOCUMENTO_REPOSITORY,
			useClass: PrismaMetadatoDocumentoRepository,
		},
	],
	exports: [
		SetMetadatoDocumentoUseCase,
		ListMetadatosByDocumentoUseCase,
		RemoveMetadatoDocumentoUseCase,
	],
})
export class MetadatoDocumentoModule {}
