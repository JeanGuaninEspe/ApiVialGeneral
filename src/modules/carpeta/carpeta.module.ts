import { Module } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { CreateCarpetaUseCase } from './application/use-cases/create-carpeta.use-case';
import { GetCarpetaByIdUseCase } from './application/use-cases/get-carpeta-by-id.use-case';
import { ListCarpetasUseCase } from './application/use-cases/list-carpetas.use-case';
import { CARPETA_REPOSITORY } from './domain/interfaces/carpeta.interface';
import { CarpetaController } from './infraestructure/controllers/carpeta.controller';
import { PrismaCarpetaRepository } from './infraestructure/repositories/prisma-carpeta.repository';

@Module({
	controllers: [CarpetaController],
	providers: [
		PrismaService,
		CreateCarpetaUseCase,
		GetCarpetaByIdUseCase,
		ListCarpetasUseCase,
		{
			provide: CARPETA_REPOSITORY,
			useClass: PrismaCarpetaRepository,
		},
	],
	exports: [CreateCarpetaUseCase, GetCarpetaByIdUseCase, ListCarpetasUseCase],
})
export class CarpetaModule {}
