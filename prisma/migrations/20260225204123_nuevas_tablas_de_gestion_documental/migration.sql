BEGIN TRY

BEGIN TRAN;

-- CreateTable
CREATE TABLE [dbo].[Usuario] (
    [id] NVARCHAR(1000) NOT NULL CONSTRAINT [Usuario_id_df] DEFAULT newid(),
    [nombre] NVARCHAR(1000) NOT NULL,
    [correo] NVARCHAR(1000) NOT NULL,
    [username] NVARCHAR(1000) NOT NULL,
    [passwordHash] NVARCHAR(1000) NOT NULL,
    [rol] NVARCHAR(1000) NOT NULL CONSTRAINT [Usuario_rol_df] DEFAULT 'USUARIO',
    [activo] BIT NOT NULL CONSTRAINT [Usuario_activo_df] DEFAULT 1,
    [ultimoLogin] DATETIME2,
    [creadoEn] DATETIME2 NOT NULL CONSTRAINT [Usuario_creadoEn_df] DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT [Usuario_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [Usuario_correo_key] UNIQUE NONCLUSTERED ([correo]),
    CONSTRAINT [Usuario_username_key] UNIQUE NONCLUSTERED ([username])
);

-- CreateTable
CREATE TABLE [dbo].[Carpeta] (
    [id] NVARCHAR(1000) NOT NULL CONSTRAINT [Carpeta_id_df] DEFAULT newid(),
    [nombre] NVARCHAR(1000) NOT NULL,
    [padreId] NVARCHAR(1000),
    [creadoEn] DATETIME2 NOT NULL CONSTRAINT [Carpeta_creadoEn_df] DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT [Carpeta_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[Documento] (
    [id] NVARCHAR(1000) NOT NULL CONSTRAINT [Documento_id_df] DEFAULT newid(),
    [titulo] NVARCHAR(1000) NOT NULL,
    [descripcion] NVARCHAR(max),
    [estado] NVARCHAR(1000) NOT NULL CONSTRAINT [Documento_estado_df] DEFAULT 'BORRADOR',
    [carpetaId] NVARCHAR(1000),
    [propietarioId] NVARCHAR(1000) NOT NULL,
    [creadoEn] DATETIME2 NOT NULL CONSTRAINT [Documento_creadoEn_df] DEFAULT CURRENT_TIMESTAMP,
    [actualizadoEn] DATETIME2 NOT NULL,
    CONSTRAINT [Documento_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[VersionDocumento] (
    [id] NVARCHAR(1000) NOT NULL CONSTRAINT [VersionDocumento_id_df] DEFAULT newid(),
    [documentoId] NVARCHAR(1000) NOT NULL,
    [nombreArchivo] NVARCHAR(1000) NOT NULL,
    [rutaArchivo] NVARCHAR(max) NOT NULL,
    [tipoMime] NVARCHAR(1000) NOT NULL,
    [tamano] INT NOT NULL,
    [version] INT NOT NULL,
    [creadoEn] DATETIME2 NOT NULL CONSTRAINT [VersionDocumento_creadoEn_df] DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT [VersionDocumento_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[PermisoDocumento] (
    [id] NVARCHAR(1000) NOT NULL CONSTRAINT [PermisoDocumento_id_df] DEFAULT newid(),
    [documentoId] NVARCHAR(1000) NOT NULL,
    [usuarioId] NVARCHAR(1000) NOT NULL,
    [permiso] NVARCHAR(1000) NOT NULL,
    CONSTRAINT [PermisoDocumento_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [PermisoDocumento_documentoId_usuarioId_key] UNIQUE NONCLUSTERED ([documentoId],[usuarioId])
);

-- CreateTable
CREATE TABLE [dbo].[MetadatoDocumento] (
    [id] NVARCHAR(1000) NOT NULL CONSTRAINT [MetadatoDocumento_id_df] DEFAULT newid(),
    [documentoId] NVARCHAR(1000) NOT NULL,
    [clave] NVARCHAR(1000) NOT NULL,
    [valor] NVARCHAR(max) NOT NULL,
    CONSTRAINT [MetadatoDocumento_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [MetadatoDocumento_documentoId_clave_key] UNIQUE NONCLUSTERED ([documentoId],[clave])
);

-- CreateTable
CREATE TABLE [dbo].[Auditoria] (
    [id] NVARCHAR(1000) NOT NULL CONSTRAINT [Auditoria_id_df] DEFAULT newid(),
    [accion] NVARCHAR(1000) NOT NULL,
    [entidad] NVARCHAR(1000) NOT NULL,
    [entidadId] NVARCHAR(1000) NOT NULL,
    [usuarioId] NVARCHAR(1000) NOT NULL,
    [creadoEn] DATETIME2 NOT NULL CONSTRAINT [Auditoria_creadoEn_df] DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT [Auditoria_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- AddForeignKey
ALTER TABLE [dbo].[Carpeta] ADD CONSTRAINT [Carpeta_padreId_fkey] FOREIGN KEY ([padreId]) REFERENCES [dbo].[Carpeta]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[Documento] ADD CONSTRAINT [Documento_carpetaId_fkey] FOREIGN KEY ([carpetaId]) REFERENCES [dbo].[Carpeta]([id]) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[Documento] ADD CONSTRAINT [Documento_propietarioId_fkey] FOREIGN KEY ([propietarioId]) REFERENCES [dbo].[Usuario]([id]) ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[VersionDocumento] ADD CONSTRAINT [VersionDocumento_documentoId_fkey] FOREIGN KEY ([documentoId]) REFERENCES [dbo].[Documento]([id]) ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[PermisoDocumento] ADD CONSTRAINT [PermisoDocumento_documentoId_fkey] FOREIGN KEY ([documentoId]) REFERENCES [dbo].[Documento]([id]) ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[PermisoDocumento] ADD CONSTRAINT [PermisoDocumento_usuarioId_fkey] FOREIGN KEY ([usuarioId]) REFERENCES [dbo].[Usuario]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[MetadatoDocumento] ADD CONSTRAINT [MetadatoDocumento_documentoId_fkey] FOREIGN KEY ([documentoId]) REFERENCES [dbo].[Documento]([id]) ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[Auditoria] ADD CONSTRAINT [Auditoria_usuarioId_fkey] FOREIGN KEY ([usuarioId]) REFERENCES [dbo].[Usuario]([id]) ON DELETE NO ACTION ON UPDATE CASCADE;

COMMIT TRAN;

END TRY
BEGIN CATCH

IF @@TRANCOUNT > 0
BEGIN
    ROLLBACK TRAN;
END;
THROW

END CATCH
