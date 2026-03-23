import { Module } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { AuditoriaModule } from '../auditoria/auditoria.module';
import { CreateDescuentoRfidUseCase } from './application/use-cases/create-descuento-rfid.use-case';
import { GetDescuentoRfidByIdUseCase } from './application/use-cases/get-descuento-rfid-by-id.use-case';
import { ListDescuentosRfidUseCase } from './application/use-cases/list-descuentos-rfid.use-case';
import { ProcessDescuentoRfidAlertsUseCase } from './application/use-cases/process-descuento-rfid-alerts.use-case';
import { UpdateDescuentoRfidUseCase } from './application/use-cases/update-descuento-rfid.use-case';
import { DESCUENTO_RFID_REPOSITORY } from './domain/interfaces/descuento-rfid.interface';
import { DescuentosRfidController } from './infraestructure/controllers/descuentos-rfid.controller';
import { PrismaDescuentoRfidRepository } from './infraestructure/repositories/prisma-descuento-rfid.repository';
import { DescuentoRfidAlertMailerService } from './infraestructure/services/descuento-rfid-alert-mailer.service';
import { DescuentoRfidAlertSchedulerService } from './infraestructure/services/descuento-rfid-alert-scheduler.service';

@Module({
	imports: [AuditoriaModule],
	controllers: [DescuentosRfidController],
	providers: [
		PrismaService,
		CreateDescuentoRfidUseCase,
		GetDescuentoRfidByIdUseCase,
		ListDescuentosRfidUseCase,
		UpdateDescuentoRfidUseCase,
		ProcessDescuentoRfidAlertsUseCase,
		DescuentoRfidAlertMailerService,
		DescuentoRfidAlertSchedulerService,
		{
			provide: DESCUENTO_RFID_REPOSITORY,
			useClass: PrismaDescuentoRfidRepository,
		},
	],
	exports: [
		CreateDescuentoRfidUseCase,
		GetDescuentoRfidByIdUseCase,
		ListDescuentosRfidUseCase,
		UpdateDescuentoRfidUseCase,
		ProcessDescuentoRfidAlertsUseCase,
	],
})
export class DescuentosRfidModule {}