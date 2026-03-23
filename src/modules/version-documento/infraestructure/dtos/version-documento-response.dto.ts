export class VersionDocumentoResponseDto {
	id!: string;
	documentoId!: string;
	nombreArchivo!: string;
	rutaArchivo!: string;
	tipoMime!: string;
	tamano!: number;
	version!: number;
	creadoEn!: Date;
}
