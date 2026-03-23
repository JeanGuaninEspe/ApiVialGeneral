import { IsOptional, IsUUID } from 'class-validator';

export class ListCarpetasQueryDto {
	@IsOptional()
	@IsUUID()
	padreId?: string;
}
