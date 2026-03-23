import {
	IsBoolean,
	IsDateString,
	IsOptional,
	IsString,
	MaxLength,
} from 'class-validator';

export class UpdateDescuentoRfidDto {
	@IsOptional()
	@IsString()
	@MaxLength(50)
	apellidosYNombres?: string;

	@IsOptional()
	@IsString()
	@MaxLength(50)
	cedulaORuc?: string;

	@IsOptional()
	@IsString()
	@MaxLength(50)
	placa?: string;

	@IsOptional()
	@IsString()
	@MaxLength(50)
	documentoIngreso?: string;

	@IsOptional()
	@IsDateString()
	fecha?: string;

	@IsOptional()
	@IsString()
	@MaxLength(50)
	asunto?: string;

	@IsOptional()
	@IsString()
	@MaxLength(50)
	peaje?: string;

	@IsOptional()
	@IsString()
	@MaxLength(50)
	autorizacion?: string;

	@IsOptional()
	@IsString()
	@MaxLength(50)
	oficioAutorizacionNegacion?: string;

	@IsOptional()
	@IsDateString()
	fechaAutorizacionNegacion?: string;

	@IsOptional()
	@IsDateString()
	vigencia?: string;

	@IsOptional()
	@IsString()
	@MaxLength(200)
	observacion?: string;

	@IsOptional()
	@IsDateString()
	fechaActivacionSiryc?: string;

	@IsOptional()
	@IsDateString()
	fechaVencimientoReal?: string;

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