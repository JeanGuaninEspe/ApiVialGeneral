import { Inject, Injectable } from '@nestjs/common';
import {
	DESCUENTO_RFID_REPOSITORY,
} from '../../domain/interfaces/descuento-rfid.interface';
import type {
	DescuentoRfidRepository,
	UpdateDescuentoRfidData,
} from '../../domain/interfaces/descuento-rfid.interface';
import { DescuentoRfid } from '../../domain/models/descuento-rfid.model';

export type UpdateDescuentoRfidCommand = {
	id: number;
	data: UpdateDescuentoRfidData;
};

@Injectable()
export class UpdateDescuentoRfidUseCase {
	constructor(
		@Inject(DESCUENTO_RFID_REPOSITORY)
		private readonly descuentoRfidRepository: DescuentoRfidRepository,
	) {}

	async execute(command: UpdateDescuentoRfidCommand): Promise<DescuentoRfid | null> {
		if (Object.keys(command.data).length === 0) {
			throw new Error('Debes enviar al menos un campo para actualizar');
		}

		return this.descuentoRfidRepository.update(command.id, command.data);
	}
}