import { Module } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { CreateAuditoriaUseCase } from './application/use-cases/create-auditoria.use-case';
import { ListAuditoriasByEntidadUseCase } from './application/use-cases/list-auditorias-by-entidad.use-case';
import { ListMyAuditoriasUseCase } from './application/use-cases/list-my-auditorias.use-case';
import { AUDITORIA_REPOSITORY } from './domain/interfaces/auditoria.interface';
import { AuditoriaController } from './infraestructure/controllers/auditoria.controller';
import { PrismaAuditoriaRepository } from './infraestructure/repositories/prisma-auditoria.repository';

@Module({
	controllers: [AuditoriaController],
	providers: [
		PrismaService,
		CreateAuditoriaUseCase,
		ListMyAuditoriasUseCase,
		ListAuditoriasByEntidadUseCase,
		{
			provide: AUDITORIA_REPOSITORY,
			useClass: PrismaAuditoriaRepository,
		},
	],
	exports: [CreateAuditoriaUseCase, ListMyAuditoriasUseCase, ListAuditoriasByEntidadUseCase],
})
export class AuditoriaModule {}
