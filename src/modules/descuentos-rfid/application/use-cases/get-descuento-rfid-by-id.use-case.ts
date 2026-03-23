import { Inject, Injectable } from '@nestjs/common';
import {
	DESCUENTO_RFID_REPOSITORY,
} from '../../domain/interfaces/descuento-rfid.interface';
import type { DescuentoRfidRepository } from '../../domain/interfaces/descuento-rfid.interface';
import { DescuentoRfid } from '../../domain/models/descuento-rfid.model';

@Injectable()
export class GetDescuentoRfidByIdUseCase {
	constructor(
		@Inject(DESCUENTO_RFID_REPOSITORY)
		private readonly descuentoRfidRepository: DescuentoRfidRepository,
	) {}

	async execute(id: number): Promise<DescuentoRfid | null> {
		return this.descuentoRfidRepository.findById(id);
	}
}