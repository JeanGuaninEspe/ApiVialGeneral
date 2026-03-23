import { IsNotEmpty, IsOptional, IsString, IsUUID, MinLength } from 'class-validator';

export class CreateDocumentoDto {
	@IsString()
	@IsNotEmpty()
	@MinLength(2)
	titulo!: string;

	@IsOptional()
	@IsString()
	descripcion?: string;

	@IsOptional()
	@IsUUID()
	carpetaId?: string;
}
