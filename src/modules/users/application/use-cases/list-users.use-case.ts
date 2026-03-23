import { Inject, Injectable } from '@nestjs/common';
import { USER_REPOSITORY } from '../../domain/interfaces/user.interface';
import type { UserRepository } from '../../domain/interfaces/user.interface';
import { User } from '../../domain/models/user.model';

@Injectable()
export class ListUsersUseCase {
	constructor(
		@Inject(USER_REPOSITORY)
		private readonly userRepository: UserRepository,
	) {}

	async execute(): Promise<User[]> {
		return this.userRepository.findMany();
	}
}