import {
	Body,
	Controller,
	Get,
	Post,
	Req,
	Res,
	UnauthorizedException,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import type { CookieOptions, Request, Response } from 'express';
import { LoginUseCase } from '../../application/use-cases/login.use-case';
import { RefreshTokenUseCase } from '../../application/use-cases/refresh-token.use-case';
import * as jwtPayloadInterface from '../../domain/interfaces/jwt-payload.interface';
import { CurrentUser } from '../decorators/current-user.decorator';
import { Public } from '../decorators/public.decorator';
import { ForgotPasswordDto } from '../dtos/forgot-password.dto';
import { ResetPasswordDto } from '../dtos/reset-password.dto';
import { LoginDto } from '../dtos/login.dto';
import { LoginResponseDto } from '../dtos/login-response.dto';
import { RefreshTokenResponseDto } from '../dtos/refresh-token-response.dto';
import { ForgotPasswordUseCase } from '../../application/use-cases/forgot-password.use-case';
import { ResetPasswordUseCase } from '../../application/use-cases/reset-password.use-case';

@Controller('auth')
export class AuthController {
	constructor(
		private readonly loginUseCase: LoginUseCase,
		private readonly refreshTokenUseCase: RefreshTokenUseCase,
		private readonly forgotPasswordUseCase: ForgotPasswordUseCase,
		private readonly resetPasswordUseCase: ResetPasswordUseCase,
	) {}

	@Public()
	@Throttle({ default: { limit: 5, ttl: 60000 } })
	@Post('login')
	async login(
		@Body() dto: LoginDto,
		@Res({ passthrough: true }) res: Response,
	): Promise<LoginResponseDto> {
		const result = await this.loginUseCase.execute({
			username: dto.username,
			password: dto.password,
		});

		this.setRefreshCookie(res, result.refreshToken);

		return {
			accessToken: result.accessToken,
			tokenType: result.tokenType,
			user: result.user,
		};
	}

	@Public()
	@Post('refresh')
	async refresh(
		@Req() req: Request,
		@Res({ passthrough: true }) res: Response,
	): Promise<RefreshTokenResponseDto> {
		const refreshToken = req.cookies?.[this.getRefreshCookieName()];

		if (!refreshToken) {
			throw new UnauthorizedException('Refresh token cookie requerido');
		}

		const result = await this.refreshTokenUseCase.execute(refreshToken);
		this.setRefreshCookie(res, result.refreshToken);

		return {
			accessToken: result.accessToken,
			tokenType: result.tokenType,
		};
	}

	@Public()
	@Post('logout')
	logout(@Res({ passthrough: true }) res: Response): { success: boolean } {
		res.clearCookie(this.getRefreshCookieName(), this.getCookieOptions());
		return { success: true };
	}

	@Public()
	@Throttle({ default: { limit: 3, ttl: 60000 } })
	@Post('forgot-password')
	async forgotPassword(@Body() dto: ForgotPasswordDto): Promise<{ message: string }> {
		await this.forgotPasswordUseCase.execute(dto.email);
		return { message: 'Si el correo electrónico existe, se ha enviado un enlace de recuperación' };
	}

	@Public()
	@Post('reset-password')
	async resetPassword(@Body() dto: ResetPasswordDto): Promise<{ message: string }> {
		await this.resetPasswordUseCase.execute(dto.token, dto.newPassword);
		return { message: 'La contraseña ha sido actualizada exitosamente' };
	}

	@Get('me')
	me(@CurrentUser() user: jwtPayloadInterface.JwtPayload): jwtPayloadInterface.JwtPayload {
		return user;
	}

	private getRefreshCookieName(): string {
		return process.env.JWT_REFRESH_COOKIE_NAME ?? 'refresh_token';
	}

	private getCookieOptions(): CookieOptions {
		const isProd = process.env.NODE_ENV === 'production';
		const domain = isProd ? process.env.COOKIE_DOMAIN : undefined;

		return {
			httpOnly: true,
			secure: isProd,
			sameSite: isProd ? 'none' : 'lax',
			domain,
			path: '/',
		};
	}

	private setRefreshCookie(res: Response, refreshToken: string): void {
		res.cookie(this.getRefreshCookieName(), refreshToken, {
			...this.getCookieOptions(),
			maxAge: this.resolveRefreshTokenMaxAge(),
		});
	}

	private resolveRefreshTokenMaxAge(): number {
		const value = process.env.JWT_REFRESH_COOKIE_MAX_AGE_MS;
		if (!value) {
			return 7 * 24 * 60 * 60 * 1000;
		}

		const parsed = Number(value);
		return Number.isFinite(parsed) && parsed > 0 ? parsed : 7 * 24 * 60 * 60 * 1000;
	}
}
