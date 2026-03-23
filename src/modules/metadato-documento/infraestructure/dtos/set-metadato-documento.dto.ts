import { IsNotEmpty, IsString, IsUUID, MinLength } from 'class-validator';

export class SetMetadatoDocumentoDto {
	@IsUUID()
	documentoId!: string;

	@IsString()
	@IsNotEmpty()
	@MinLength(2)
	clave!: string;

	@IsString()
	@IsNotEmpty()
	valor!: string;
}
