import { Inject, Injectable, Logger } from '@nestjs/common';
import { CreateAuditoriaUseCase } from '../../../auditoria/application/use-cases/create-auditoria.use-case';
import {
	DESCUENTO_RFID_REPOSITORY,
} from '../../domain/interfaces/descuento-rfid.interface';
import type {
	DescuentoRfidRepository,
	VigenciaAlertAction,
} from '../../domain/interfaces/descuento-rfid.interface';
import { DescuentoRfid } from '../../domain/models/descuento-rfid.model';
import { DescuentoRfidAlertMailerService } from '../../infraestructure/services/descuento-rfid-alert-mailer.service';

type ProcessAlertsResult = {
	processed: number;
	sent: number;
	skipped: number;
};

type ProcessAlertsOptions = {
	force?: boolean;
};

type AlertDecision = {
	action: VigenciaAlertAction;
	title: string;
	daysRemaining: number;
};

@Injectable()
export class ProcessDescuentoRfidAlertsUseCase {
	private readonly logger = new Logger(ProcessDescuentoRfidAlertsUseCase.name);

	constructor(
		@Inject(DESCUENTO_RFID_REPOSITORY)
		private readonly descuentoRfidRepository: DescuentoRfidRepository,
		private readonly descuentoRfidAlertMailerService: DescuentoRfidAlertMailerService,
		private readonly createAuditoriaUseCase: CreateAuditoriaUseCase,
	) {}

	async execute(options?: ProcessAlertsOptions): Promise<ProcessAlertsResult> {
		const force = options?.force ?? false;
		const actorUserId = await this.descuentoRfidRepository.findAlertActorUserId();

		if (!actorUserId) {
			throw new Error('No existe un usuario administrador activo para registrar auditoría');
		}

		const maxAlertDate = this.addDays(this.startOfToday(), 90);
		const descuentos = await this.descuentoRfidRepository.findManyExpiringBefore(maxAlertDate);

		let sent = 0;
		let skipped = 0;

		for (const descuento of descuentos) {
			const decision = await this.resolvePendingAlert(descuento, force);

			if (!decision) {
				skipped += 1;
				continue;
			}

			const recipients = this.resolveRecipientsForPeaje(descuento.peaje);

			if (recipients.length === 0) {
				this.logger.warn(
					`No hay destinatarios configurados para el peaje ${descuento.peaje} del descuento RFID ${descuento.id}`,
				);
				skipped += 1;
				continue;
			}

			await this.descuentoRfidAlertMailerService.sendVigenciaAlert({
				descuento,
				alertTitle: decision.title,
				daysRemaining: decision.daysRemaining,
				recipients,
			});

			await this.createAuditoriaUseCase.execute({
				accion: decision.action,
				entidad: 'DESCUENTO_RFID',
				entidadId: String(descuento.id),
				usuarioId: actorUserId,
			});

			sent += 1;
		}

		this.logger.log(`Proceso de alertas RFID completado. force=${force} Procesados=${descuentos.length}, enviados=${sent}, omitidos=${skipped}`);

		return {
			processed: descuentos.length,
			sent,
			skipped,
		};
	}

	private async resolvePendingAlert(
		descuento: DescuentoRfid,
		force: boolean,
	): Promise<AlertDecision | null> {
		const daysRemaining = this.calculateDaysRemaining(descuento.vigencia);

		if (daysRemaining < 0) {
			return null;
		}

		if (daysRemaining <= 3) {
			return this.resolveThresholdAlert(
				descuento.id,
				'ALERTA_VIGENCIA_3_DIAS',
				'Alerta final de vigencia: vence en 3 días o menos',
				daysRemaining,
				force,
			);
		}

		if (daysRemaining <= 30) {
			return this.resolveThresholdAlert(
				descuento.id,
				'ALERTA_VIGENCIA_1_MES',
				'Alerta de vigencia: vence en 1 mes o menos',
				daysRemaining,
				force,
			);
		}

		if (daysRemaining <= 90) {
			return this.resolveThresholdAlert(
				descuento.id,
				'ALERTA_VIGENCIA_3_MESES',
				'Alerta de vigencia: vence en 3 meses o menos',
				daysRemaining,
				force,
			);
		}

		return null;
	}

	private async resolveThresholdAlert(
		descuentoId: number,
		action: VigenciaAlertAction,
		title: string,
		daysRemaining: number,
		force: boolean,
	): Promise<AlertDecision | null> {
		if (force) {
			return {
				action,
				title,
				daysRemaining,
			};
		}

		const wasSent = await this.descuentoRfidRepository.hasAlertBeenSent(descuentoId, action);

		if (wasSent) {
			return null;
		}

		return {
			action,
			title,
			daysRemaining,
		};
	}

	private resolveRecipientsForPeaje(peaje: string): string[] {
		const defaultRecipients = this.parseRecipients(process.env.ALERT_VIGENCIA_RECIPIENTS);
		const peajeRecipients = this.parseRecipients(this.getPeajeRecipientsEnv(peaje));

		return Array.from(new Set([...defaultRecipients, ...peajeRecipients]));
	}

	private getPeajeRecipientsEnv(peaje: string): string | undefined {
		const normalizedPeaje = this.normalizePeaje(peaje);

		if (normalizedPeaje === 'CONGOMA') {
			return process.env.ALERT_VIGENCIA_RECIPIENTS_CONGOMA;
		}

		if (normalizedPeaje === 'LOS_ANGELES') {
			return process.env.ALERT_VIGENCIA_RECIPIENTS_LOS_ANGELES;
		}

		return undefined;
	}

	private parseRecipients(value?: string): string[] {
		return (value ?? '')
			.split(',')
			.map((recipient) => recipient.trim())
			.filter(Boolean);
	}

	private normalizePeaje(peaje: string): string {
		return peaje
			.normalize('NFD')
			.replace(/[\u0300-\u036f]/g, '')
			.toUpperCase()
			.replace(/[^A-Z0-9]+/g, '_')
			.replace(/^_+|_+$/g, '');
	}

	private startOfToday(): Date {
		const today = new Date();
		today.setHours(0, 0, 0, 0);
		return today;
	}

	private addDays(date: Date, days: number): Date {
		const result = new Date(date);
		result.setDate(result.getDate() + days);
		return result;
	}

	private calculateDaysRemaining(vigencia: Date): number {
		const startOfToday = this.startOfToday();
		const endDate = new Date(vigencia);
		endDate.setHours(0, 0, 0, 0);

		return Math.ceil((endDate.getTime() - startOfToday.getTime()) / (1000 * 60 * 60 * 24));
	}
}