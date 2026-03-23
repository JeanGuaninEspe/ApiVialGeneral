import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import { AuthController } from '../src/modules/auth/infraestructure/controllers/auth.controller';
import { LoginUseCase } from '../src/modules/auth/application/use-cases/login.use-case';
import { RefreshTokenUseCase } from '../src/modules/auth/application/use-cases/refresh-token.use-case';

describe('AuthController (e2e)', () => {
	let app: INestApplication;
	const loginUseCase = {
		execute: jest.fn(),
	};
	const refreshTokenUseCase = {
		execute: jest.fn(),
	};

	beforeAll(async () => {
		const moduleFixture: TestingModule = await Test.createTestingModule({
			controllers: [AuthController],
			providers: [
				{ provide: LoginUseCase, useValue: loginUseCase },
				{ provide: RefreshTokenUseCase, useValue: refreshTokenUseCase },
			],
		}).compile();

		app = moduleFixture.createNestApplication();
		app.useGlobalPipes(
			new ValidationPipe({
				whitelist: true,
				forbidNonWhitelisted: true,
				transform: true,
			}),
		);
		app.use(cookieParser());
		await app.init();
	});

	afterEach(() => {
		jest.clearAllMocks();
	});

	afterAll(async () => {
		await app.close();
	});

	it('POST /auth/login should validate payload, return access token, and set refresh cookie', async () => {
		loginUseCase.execute.mockResolvedValue({
			accessToken: 'access-token',
			refreshToken: 'refresh-token',
			tokenType: 'Bearer',
			user: {
				id: '11111111-1111-1111-1111-111111111111',
				username: 'jpguanin',
				role: 'USER',
			},
		});

		await request(app.getHttpServer())
			.post('/auth/login')
			.send({ username: 'jpguanin', password: 'Password123' })
			.expect(201)
			.expect((res) => {
				expect(res.body.accessToken).toBe('access-token');
				expect(res.body.refreshToken).toBeUndefined();
				expect(res.headers['set-cookie']).toBeDefined();
				expect(res.headers['set-cookie'][0]).toContain('refresh_token=refresh-token');
			});

		expect(loginUseCase.execute).toHaveBeenCalledWith({
			username: 'jpguanin',
			password: 'Password123',
		});
	});

	it('POST /auth/login should reject invalid payload', async () => {
		await request(app.getHttpServer())
			.post('/auth/login')
			.send({ username: '', password: '123' })
			.expect(400);
	});

	it('POST /auth/refresh should return new access token and rotate refresh cookie', async () => {
		refreshTokenUseCase.execute.mockResolvedValue({
			accessToken: 'new-access-token',
			refreshToken: 'new-refresh-token',
			tokenType: 'Bearer',
		});

		await request(app.getHttpServer())
			.post('/auth/refresh')
			.set('Cookie', ['refresh_token=old-refresh-token'])
			.expect(201)
			.expect((res) => {
				expect(res.body.accessToken).toBe('new-access-token');
				expect(res.body.refreshToken).toBeUndefined();
				expect(res.headers['set-cookie']).toBeDefined();
				expect(res.headers['set-cookie'][0]).toContain('refresh_token=new-refresh-token');
			});

		expect(refreshTokenUseCase.execute).toHaveBeenCalledWith('old-refresh-token');
	});
});
