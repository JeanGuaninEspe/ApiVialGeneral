import { Injectable, Logger } from '@nestjs/common';
import Handlebars from 'handlebars';
import nodemailer from 'nodemailer';
import { DescuentoRfid } from '../../domain/models/descuento-rfid.model';

type SendVigenciaAlertParams = {
	descuento: DescuentoRfid;
	alertTitle: string;
	daysRemaining: number;
	recipients: string[];
};

@Injectable()
export class DescuentoRfidAlertMailerService {
	private readonly logger = new Logger(DescuentoRfidAlertMailerService.name);

	async sendVigenciaAlert(params: SendVigenciaAlertParams): Promise<void> {
		const transporter = this.createTransporter();
		const from = process.env.SMTP_FROM;

		if (!from) {
			throw new Error('SMTP_FROM no está configurado');
		}

		const template = Handlebars.compile(this.getTemplate());
		const html = template({
			alertTitle: params.alertTitle,
			daysRemaining: params.daysRemaining,
			placa: params.descuento.placa,
			fullName: params.descuento.apellidosYNombres,
			cedulaOrRuc: params.descuento.cedulaORuc,
			correo: params.descuento.correo ?? 'No registrado',
			telefono: params.descuento.telefono ?? 'No registrado',
			vigencia: this.formatDate(params.descuento.vigencia),
			peaje: params.descuento.peaje,
			autorizacion: params.descuento.autorizacion,
			observacion: params.descuento.observacion ?? 'Sin observaciones',
		});

		await transporter.sendMail({
			from,
			to: params.recipients.join(','),
			subject: `[Alerta RFID] ${params.alertTitle} - ${params.descuento.placa}`,
			html,
		});

		this.logger.log(
			`Alerta enviada para descuento RFID ${params.descuento.id} a ${params.recipients.join(', ')}`,
		);
	}

	private createTransporter() {
		const host = process.env.SMTP_HOST;
		const port = Number(process.env.SMTP_PORT ?? '587');
		const user = process.env.SMTP_USER;
		const pass = process.env.SMTP_PASS;
		const secure = process.env.SMTP_SECURE === 'true';

		if (!host || !user || !pass) {
			throw new Error('SMTP_HOST, SMTP_USER y SMTP_PASS son requeridos');
		}

		return nodemailer.createTransport({
			host,
			port,
			secure,
			auth: {
				user,
				pass,
			},
		});
	}

	private formatDate(value: Date): string {
		return new Intl.DateTimeFormat('es-EC', {
			dateStyle: 'full',
		}).format(value);
	}

	private getTemplate(): string {
		return `
			<div style="font-family: Arial, sans-serif; color: #1f2937; line-height: 1.5;">
				<h2 style="color: #b91c1c;">{{alertTitle}}</h2>
				<p>El descuento RFID de la siguiente persona está próximo a vencer.</p>
				<p><strong>Días restantes:</strong> {{daysRemaining}}</p>
				<table style="border-collapse: collapse; width: 100%; max-width: 720px;">
					<tr><td style="padding: 8px; border: 1px solid #d1d5db;"><strong>Placa</strong></td><td style="padding: 8px; border: 1px solid #d1d5db;">{{placa}}</td></tr>
					<tr><td style="padding: 8px; border: 1px solid #d1d5db;"><strong>Nombre</strong></td><td style="padding: 8px; border: 1px solid #d1d5db;">{{fullName}}</td></tr>
					<tr><td style="padding: 8px; border: 1px solid #d1d5db;"><strong>Cédula/RUC</strong></td><td style="padding: 8px; border: 1px solid #d1d5db;">{{cedulaOrRuc}}</td></tr>
					<tr><td style="padding: 8px; border: 1px solid #d1d5db;"><strong>Correo</strong></td><td style="padding: 8px; border: 1px solid #d1d5db;">{{correo}}</td></tr>
					<tr><td style="padding: 8px; border: 1px solid #d1d5db;"><strong>Teléfono</strong></td><td style="padding: 8px; border: 1px solid #d1d5db;">{{telefono}}</td></tr>
					<tr><td style="padding: 8px; border: 1px solid #d1d5db;"><strong>Vigencia</strong></td><td style="padding: 8px; border: 1px solid #d1d5db;">{{vigencia}}</td></tr>
					<tr><td style="padding: 8px; border: 1px solid #d1d5db;"><strong>Peaje</strong></td><td style="padding: 8px; border: 1px solid #d1d5db;">{{peaje}}</td></tr>
					<tr><td style="padding: 8px; border: 1px solid #d1d5db;"><strong>Autorización</strong></td><td style="padding: 8px; border: 1px solid #d1d5db;">{{autorizacion}}</td></tr>
					<tr><td style="padding: 8px; border: 1px solid #d1d5db;"><strong>Observación</strong></td><td style="padding: 8px; border: 1px solid #d1d5db;">{{observacion}}</td></tr>
				</table>
				<p style="margin-top: 16px;">Se recomienda contactar al usuario para la renovación.</p>
			</div>
		`;
	}
}