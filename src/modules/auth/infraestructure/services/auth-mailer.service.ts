import { Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class AuthMailerService {
	private readonly logger = new Logger(AuthMailerService.name);
	private transporter: nodemailer.Transporter;

	constructor() {
		this.transporter = nodemailer.createTransport({
			host: process.env.SMTP_HOST,
			port: parseInt(process.env.SMTP_PORT || '587', 10),
			secure: process.env.SMTP_SECURE === 'true',
			auth: {
				user: process.env.SMTP_USER,
				pass: process.env.SMTP_PASS,
			},
		});
	}

	async sendPasswordResetEmail(to: string, resetToken: string): Promise<void> {
		const frontendUrl = process.env.CORS_ORIGIN || 'http://localhost:5173';
		const resetUrl = `${frontendUrl}/reset-password?token=${resetToken}`;

		const mailOptions = {
			from: process.env.SMTP_FROM,
			to,
			subject: 'Recuperación de Contraseña - Gestión Documental Vial25',
			html: `
				<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 5px;">
					<h2 style="color: #333;">Recuperación de Contraseña</h2>
					<p>Hola,</p>
					<p>Has solicitado restablecer tu contraseña para el sistema de Gestión Documental. Haz clic en el botón de abajo para cambiar tu contraseña.</p>
					<div style="text-align: center; margin: 30px 0;">
						<a href="${resetUrl}" style="background-color: #004680; color: white; padding: 12px 20px; text-decoration: none; border-radius: 4px; display: inline-block;">Restablecer Contraseña</a>
					</div>
					<p style="font-size: 14px; color: #555;">Si no solicitaste este cambio, puedes ignorar este correo de forma segura.</p>
					<p style="font-size: 14px; color: #555;">El enlace expirará en 1 hora.</p>
					<hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;" />
					<p style="font-size: 12px; color: #999; text-align: center;">Este es un mensaje automático, por favor no respondas a este correo.</p>
				</div>
			`,
		};

		try {
			await this.transporter.sendMail(mailOptions);
			this.logger.log(`Email de recuperación enviado a ${to}`);
		} catch (error) {
			this.logger.error(`Error al enviar email de recuperación a ${to}:`, error);
			throw new Error('No se pudo enviar el correo de recuperación');
		}
	}
}