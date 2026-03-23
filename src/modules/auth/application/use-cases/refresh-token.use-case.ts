import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { StringValue } from 'ms';
import { USER_REPOSITORY } from '../../../users/domain/interfaces/user.interface';
import type { UserRepository } from '../../../users/domain/interfaces/user.interface';
import { JwtPayload } from '../../domain/interfaces/jwt-payload.interface';
import { RefreshTokenResponseDto } from '../../infraestructure/dtos/refresh-token-response.dto';

const jwtRefreshExpiresIn = (process.env.JWT_REFRESH_EXPIRES_IN ?? '7d') as StringValue;

type RefreshTokenResult = {
	accessToken: string;
	refreshToken: string;
	tokenType: 'Bearer';
};

@Injectable()
export class RefreshTokenUseCase {
	constructor(
		@Inject(USER_REPOSITORY)
		private readonly userRepository: UserRepository,
		private readonly jwtService: JwtService,
	) {}

	async execute(refreshToken: string): Promise<RefreshTokenResult> {
		const refreshSecret = process.env.JWT_REFRESH_SECRET;

		if (!refreshSecret) {
			throw new UnauthorizedException('Refresh token no configurado');
		}

		let payload: JwtPayload;

		try {
			payload = await this.jwtService.verifyAsync<JwtPayload>(refreshToken, {
				secret: refreshSecret,
			});
		} catch {
			throw new UnauthorizedException('Refresh token inválido');
		}

		const user = await this.userRepository.findById(payload.sub);

		if (!user || !user.isActive) {
			throw new UnauthorizedException('Usuario inválido');
		}

		const accessToken = await this.jwtService.signAsync({
			sub: user.id,
			username: user.username,
			role: user.role,
		});

		const newRefreshToken = await this.jwtService.signAsync(
			{
				sub: user.id,
				username: user.username,
				role: user.role,
			},
			{
				secret: refreshSecret,
				expiresIn: jwtRefreshExpiresIn,
			},
		);

		return {
			accessToken,
			refreshToken: newRefreshToken,
			tokenType: 'Bearer',
		};
	}
}
