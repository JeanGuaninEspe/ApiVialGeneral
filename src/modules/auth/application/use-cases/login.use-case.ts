import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { compare } from 'bcryptjs';
import type { StringValue } from 'ms';
import { CreateAuditoriaUseCase } from '../../../auditoria/application/use-cases/create-auditoria.use-case';
import { USER_REPOSITORY } from '../../../users/domain/interfaces/user.interface';
import type { UserRepository } from '../../../users/domain/interfaces/user.interface';
import { LoginResponseDto } from '../../infraestructure/dtos/login-response.dto';

const jwtRefreshExpiresIn = (process.env.JWT_REFRESH_EXPIRES_IN ?? '7d') as StringValue;

type LoginCommand = {
	username: string;
	password: string;
};

type LoginResult = {
	accessToken: string;
	refreshToken: string;
	tokenType: 'Bearer';
	user: {
		id: string;
		username: string;
		role: LoginResponseDto['user']['role'];
	};
};

@Injectable()
export class LoginUseCase {
	constructor(
		@Inject(USER_REPOSITORY)
		private readonly userRepository: UserRepository,
		private readonly jwtService: JwtService,
		private readonly createAuditoriaUseCase: CreateAuditoriaUseCase,
	) {}

	async execute(command: LoginCommand): Promise<LoginResult> {
		const user = await this.userRepository.findByUsername(command.username);

		if (!user || !user.isActive) {
			if (user) {
				await this.safeAudit('LOGIN_FALLIDO', user.id, user.id);
			}

			throw new UnauthorizedException('Credenciales inválidas');
		}

		const isPasswordValid = await compare(command.password, user.passwordHash);

		if (!isPasswordValid) {
			await this.safeAudit('LOGIN_FALLIDO', user.id, user.id);
			throw new UnauthorizedException('Credenciales inválidas');
		}

		const payload = {
			sub: user.id,
			username: user.username,
			role: user.role,
		};

		const refreshSecret = process.env.JWT_REFRESH_SECRET;

		if (!refreshSecret) {
			throw new UnauthorizedException('Refresh token no configurado');
		}

		const accessToken = await this.jwtService.signAsync(payload);
		const refreshToken = await this.jwtService.signAsync(payload, {
			secret: refreshSecret,
			expiresIn: jwtRefreshExpiresIn,
		});

		const response: LoginResult = {
			accessToken,
			refreshToken,
			tokenType: 'Bearer',
			user: {
				id: user.id,
				username: user.username,
				role: user.role,
			},
		};

		await this.safeAudit('LOGIN_EXITOSO', user.id, user.id);

		return response;
	}

	private async safeAudit(accion: string, entidadId: string, usuarioId: string): Promise<void> {
		try {
			await this.createAuditoriaUseCase.execute({
				accion,
				entidad: 'USUARIO',
				entidadId,
				usuarioId,
			});
		} catch {
			// Non-blocking by design for auth flow.
		}
	}
}
