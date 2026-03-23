import {
	BadRequestException,
	Body,
	ConflictException,
	Controller,
	Get,
	NotFoundException,
	Param,
	Patch,
	ParseUUIDPipe,
	Post,
} from '@nestjs/common';
import { CurrentUser } from '../../../auth/infraestructure/decorators/current-user.decorator';
import { Roles } from '../../../auth/infraestructure/decorators/roles.decorator';
import { hash } from 'bcryptjs';
import { CreateAuditoriaUseCase } from '../../../auditoria/application/use-cases/create-auditoria.use-case';
import { ChangeUserRoleUseCase } from '../../application/use-cases/change-user-role.use-case';
import { CreateUserUseCase } from '../../application/use-cases/create-user.use-case';
import { GetUserByIdUseCase } from '../../application/use-cases/get-user-by-id.use-case';
import { ListUsersUseCase } from '../../application/use-cases/list-users.use-case';
import { UpdateUserAdminUseCase } from '../../application/use-cases/update-user-admin.use-case';
import { UserRole } from '../../domain/models/user.model';
import { ChangeUserRoleDto } from '../dtos/change-user-role.dto';
import { CreateUserDto } from '../dtos/create-user.dto';
import { UpdateUserAdminDto } from '../dtos/update-user-admin.dto';
import { User } from '../../domain/models/user.model';
import { UserResponseDto } from '../dtos/user-response.dto';
import { Public } from '../../../auth/infraestructure/decorators/public.decorator';

@Controller('users')
export class UsersController {
	constructor(
		private readonly createAuditoriaUseCase: CreateAuditoriaUseCase,
		private readonly createUserUseCase: CreateUserUseCase,
		private readonly getUserByIdUseCase: GetUserByIdUseCase,
		private readonly changeUserRoleUseCase: ChangeUserRoleUseCase,
		private readonly listUsersUseCase: ListUsersUseCase,
		private readonly updateUserAdminUseCase: UpdateUserAdminUseCase,
	) {}

	@Public()
	@Post()
	async create(@Body() dto: CreateUserDto): Promise<UserResponseDto> {
		try {
			const user = await this.createUserUseCase.execute({
				fullName: dto.fullName,
				email: dto.email,
				passwordHash: await this.hashPassword(dto.password),
			});

			await this.safeAuditRegister(user.id);

			return this.toResponse(user);
		} catch (error) {
			if (error instanceof Error && error.message.includes('Ya existe un usuario con ese correo')) {
				throw new ConflictException(error.message);
			}

			if (error instanceof Error) {
				throw new BadRequestException(error.message);
			}

			throw error;
		}
	}

	@Roles(UserRole.ADMIN)
	@Get()
	async findAll(): Promise<UserResponseDto[]> {
		const users = await this.listUsersUseCase.execute();
		return users.map((user) => this.toResponse(user));
	}

	@Get(':id')
	async findById(
		@Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
	): Promise<UserResponseDto> {
		const user = await this.getUserByIdUseCase.execute(id);

		if (!user) {
			throw new NotFoundException('Usuario no encontrado');
		}

		return this.toResponse(user);
	}

	@Roles(UserRole.ADMIN)
	@Patch(':id')
	async updateByAdmin(
		@Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
		@Body() dto: UpdateUserAdminDto,
		@CurrentUser('sub') actorUserId: string,
	): Promise<UserResponseDto> {
		try {
			const user = await this.updateUserAdminUseCase.execute({
				userId: id,
				actorUserId,
				fullName: dto.fullName,
				email: dto.email,
				username: dto.username,
				passwordHash: dto.password ? await this.hashPassword(dto.password) : undefined,
				role: dto.role,
				isActive: dto.isActive,
			});

			if (!user) {
				throw new NotFoundException('Usuario no encontrado');
			}

			return this.toResponse(user);
		} catch (error) {
			if (
				error instanceof Error &&
				(error.message.includes('Ya existe un usuario con ese correo') ||
					error.message.includes('Ya existe un usuario con ese username'))
			) {
				throw new ConflictException(error.message);
			}

			if (error instanceof NotFoundException) {
				throw error;
			}

			if (error instanceof Error) {
				throw new BadRequestException(error.message);
			}

			throw error;
		}
	}

	@Roles(UserRole.ADMIN)
	@Patch(':id/role')
	async changeRole(
		@Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
		@Body() dto: ChangeUserRoleDto,
		@CurrentUser('sub') actorUserId: string,
	): Promise<UserResponseDto> {
		const user = await this.changeUserRoleUseCase.execute({
			userId: id,
			role: dto.role,
			actorUserId,
		});

		if (!user) {
			throw new NotFoundException('Usuario no encontrado');
		}

		return this.toResponse(user);
	}

	private toResponse(user: User): UserResponseDto {
		return {
			id: user.id,
			fullName: user.fullName,
			username: user.username,
			email: user.email,
			role: user.role,
			isActive: user.isActive,
			createdAt: user.createdAt,
			updatedAt: user.updatedAt,
		};
	}

	private async hashPassword(password: string): Promise<string> {
		return hash(password, 10);
	}

	private async safeAuditRegister(userId: string): Promise<void> {
		try {
			await this.createAuditoriaUseCase.execute({
				accion: 'REGISTRO_USUARIO',
				entidad: 'USUARIO',
				entidadId: userId,
				usuarioId: userId,
			});
		} catch {
			// Non-blocking by design for signup flow.
		}
	}
}
