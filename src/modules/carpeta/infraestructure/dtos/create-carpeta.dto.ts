import { IsNotEmpty, IsOptional, IsString, IsUUID, MinLength } from 'class-validator';

export class CreateCarpetaDto {
	@IsString()
	@IsNotEmpty()
	@MinLength(2)
	nombre!: string;

	@IsOptional()
	@IsUUID()
	padreId?: string;
}
