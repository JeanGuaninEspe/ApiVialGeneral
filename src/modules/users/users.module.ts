import { Module } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { AuditoriaModule } from '../auditoria/auditoria.module';
import { ChangeUserRoleUseCase } from './application/use-cases/change-user-role.use-case';
import { CreateUserUseCase } from './application/use-cases/create-user.use-case';
import { GetUserByIdUseCase } from './application/use-cases/get-user-by-id.use-case';
import { ListUsersUseCase } from './application/use-cases/list-users.use-case';
import { UpdateUserAdminUseCase } from './application/use-cases/update-user-admin.use-case';
import { USER_REPOSITORY } from './domain/interfaces/user.interface';
import { PrismaUserRepository } from './infraestructure/repositories/prisma-user.repository';
import { UsersController } from './infraestructure/controllers/users.controller';

@Module({
	imports: [AuditoriaModule],
	controllers: [UsersController],
	providers: [
		PrismaService,
		CreateUserUseCase,
		GetUserByIdUseCase,
		ListUsersUseCase,
		UpdateUserAdminUseCase,
		ChangeUserRoleUseCase,
		{
			provide: USER_REPOSITORY,
			useClass: PrismaUserRepository,
		},
	],
	exports: [
		CreateUserUseCase,
		GetUserByIdUseCase,
		ListUsersUseCase,
		UpdateUserAdminUseCase,
		ChangeUserRoleUseCase,
		USER_REPOSITORY,
	],
})
export class UsersModule {}
