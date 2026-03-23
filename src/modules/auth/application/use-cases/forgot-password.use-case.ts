import { Inject, Injectable } from '@nestjs/common';
import * as crypto from 'crypto';
import { USER_REPOSITORY } from '../../../users/domain/interfaces/user.interface';
import type { UserRepository } from '../../../users/domain/interfaces/user.interface';
import { AuthMailerService } from '../../infraestructure/services/auth-mailer.service';

@Injectable()
export class ForgotPasswordUseCase {
	constructor(
		@Inject(USER_REPOSITORY)
		private readonly userRepository: UserRepository,
		private readonly authMailerService: AuthMailerService
	) {}

	async execute(email: string): Promise<void> {
		const user = await this.userRepository.findByEmail(email);

		if (!user) {
			// No revelamos si el usuario existe o no por seguridad
			return;
		}

		// Generar token
		const resetToken = crypto.randomBytes(32).toString('hex');
		
		// Token expira en 1 hora (3600000 ms)
		const expires = new Date(Date.now() + 3600000);

		user.setResetPasswordToken(resetToken, expires);
		await this.userRepository.update(user);

		await this.authMailerService.sendPasswordResetEmail(user.email, resetToken);
	}
}