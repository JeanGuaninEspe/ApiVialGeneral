import { Inject, Injectable, BadRequestException } from '@nestjs/common';
import { hash } from 'bcryptjs';
import { USER_REPOSITORY } from '../../../users/domain/interfaces/user.interface';
import type { UserRepository } from '../../../users/domain/interfaces/user.interface';

@Injectable()
export class ResetPasswordUseCase {
	constructor(
		@Inject(USER_REPOSITORY)
		private readonly userRepository: UserRepository,
	) {}

	async execute(token: string, newPassword: string): Promise<void> {
		const user = await this.userRepository.findByResetToken(token);

		if (!user) {
			throw new BadRequestException('Token inválido o expirado.');
		}

		if (user.resetPasswordExpires && user.resetPasswordExpires < new Date()) {
			throw new BadRequestException('El token ha expirado.');
		}

		const hashedPassword = await hash(newPassword, 10);
		
		user.changePasswordHash(hashedPassword);
		user.clearResetPasswordToken();

		await this.userRepository.update(user);
	}
}