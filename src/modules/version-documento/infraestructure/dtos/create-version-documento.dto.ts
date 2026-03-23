import { IsInt, IsNotEmpty, IsString, IsUUID, Min } from 'class-validator';

export class CreateVersionDocumentoDto {
	@IsUUID()
	documentoId!: string;

	@IsString()
	@IsNotEmpty()
	nombreArchivo!: string;

	@IsString()
	@IsNotEmpty()
	rutaArchivo!: string;

	@IsString()
	@IsNotEmpty()
	tipoMime!: string;

	@IsInt()
	@Min(1)
	tamano!: number;
}
