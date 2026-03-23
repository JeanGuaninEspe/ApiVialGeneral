import {
	IsBoolean,
	IsDateString,
	IsNotEmpty,
	IsOptional,
	IsString,
	MaxLength,
} from 'class-validator';

export class CreateDescuentoRfidDto {
	@IsString()
	@IsNotEmpty()
	@MaxLength(50)
	apellidosYNombres!: string;

	@IsString()
	@IsNotEmpty()
	@MaxLength(50)
	cedulaORuc!: string;

	@IsString()
	@IsNotEmpty()
	@MaxLength(50)
	placa!: string;

	@IsOptional()
	@IsString()
	@MaxLength(50)
	documentoIngreso?: string;

	@IsOptional()
	@IsDateString()
	fecha?: string;

	@IsString()
	@IsNotEmpty()
	@MaxLength(50)
	asunto!: string;

	@IsString()
	@IsNotEmpty()
	@MaxLength(50)
	peaje!: string;

	@IsString()
	@IsNotEmpty()
	@MaxLength(50)
	autorizacion!: string;

	@IsString()
	@IsNotEmpty()
	@MaxLength(50)
	oficioAutorizacionNegacion!: string;

	@IsDateString()
	fechaAutorizacionNegacion!: string;

	@IsDateString()
	vigencia!: string;

	@IsOptional()
	@IsString()
	@MaxLength(200)
	observacion?: string;

	@IsOptional()
	@IsDateString()
	fechaActivacionSiryc?: string;

	@IsDateString()
	fechaVencimientoReal!: string;

	@IsOptional()
	@IsString()
	@MaxLength(1)
	ultimaPasadaConDescuentoNoAutorizado?: string;

	@IsOptional()
	@IsString()
	@MaxLength(150)
	correo?: string;

	@IsOptional()
	@IsString()
	@MaxLength(50)
	telefono?: string;

	@IsOptional()
	@IsBoolean()
	activo?: boolean;
}