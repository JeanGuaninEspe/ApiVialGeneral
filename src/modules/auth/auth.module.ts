import 'dotenv/config';
import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import type { StringValue } from 'ms';
import { AuditoriaModule } from '../auditoria/auditoria.module';
import { UsersModule } from '../users/users.module';
import { LoginUseCase } from './application/use-cases/login.use-case';
import { RefreshTokenUseCase } from './application/use-cases/refresh-token.use-case';
import { ForgotPasswordUseCase } from './application/use-cases/forgot-password.use-case';
import { ResetPasswordUseCase } from './application/use-cases/reset-password.use-case';
import { AuthMailerService } from './infraestructure/services/auth-mailer.service';
import { AuthController } from './infraestructure/controllers/auth.controller';
import { JwtAuthGuard } from './infraestructure/guards/jwt-auth.guard';
import { RolesGuard } from './infraestructure/guards/roles.guard';
import { JwtStrategy } from './infraestructure/strategies/jwt.strategy';

const jwtExpiresIn = (process.env.JWT_EXPIRES_IN ?? '1d') as StringValue;

@Module({
	imports: [
		AuditoriaModule,
		UsersModule,
		PassportModule,
		JwtModule.register({
			secret: process.env.JWT_SECRET,
			signOptions: {
				expiresIn: jwtExpiresIn,
			},
		}),
	],
	controllers: [AuthController],
	providers: [
		LoginUseCase,
		RefreshTokenUseCase,
		ForgotPasswordUseCase,
		ResetPasswordUseCase,
		AuthMailerService,
		JwtStrategy,
		{
			provide: APP_GUARD,
			useClass: JwtAuthGuard,
		},
		{
			provide: APP_GUARD,
			useClass: RolesGuard,
		},
	],
	exports: [JwtModule],
})
export class AuthModule {}
