import { IsNotEmpty, IsString, MinLength } from 'class-validator';

export class CreateAuditoriaDto {
	@IsString()
	@IsNotEmpty()
	@MinLength(2)
	accion!: string;

	@IsString()
	@IsNotEmpty()
	@MinLength(2)
	entidad!: string;

	@IsString()
	@IsNotEmpty()
	entidadId!: string;
}
