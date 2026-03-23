import { IsBoolean, IsOptional } from 'class-validator';

export class ProcessDescuentoRfidAlertsDto {
	@IsOptional()
	@IsBoolean()
	force?: boolean;
}