import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { ProcessDescuentoRfidAlertsUseCase } from '../../application/use-cases/process-descuento-rfid-alerts.use-case';

@Injectable()
export class DescuentoRfidAlertSchedulerService {
	private readonly logger = new Logger(DescuentoRfidAlertSchedulerService.name);

	constructor(
		private readonly processDescuentoRfidAlertsUseCase: ProcessDescuentoRfidAlertsUseCase,
	) {}

	@Cron(CronExpression.EVERY_DAY_AT_8AM)
	async handleDailyAlerts(): Promise<void> {
		try {
			await this.processDescuentoRfidAlertsUseCase.execute();
		} catch (error) {
			this.logger.error('No se pudo ejecutar el proceso diario de alertas RFID', error);
		}
	}
}