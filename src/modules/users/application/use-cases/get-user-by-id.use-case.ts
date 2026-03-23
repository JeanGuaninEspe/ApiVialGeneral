import { Inject, Injectable } from '@nestjs/common';
import { USER_REPOSITORY } from '../../domain/interfaces/user.interface';
import type { UserRepository } from '../../domain/interfaces/user.interface';
import { User } from '../../domain/models/user.model';

@Injectable()
export class GetUserByIdUseCase {
	constructor(
		@Inject(USER_REPOSITORY)
		private readonly userRepository: UserRepository,
	) {}

	async execute(id: string): Promise<User | null> {
		return this.userRepository.findById(id);
	}
}

