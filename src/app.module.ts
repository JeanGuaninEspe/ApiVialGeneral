import { Module } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { APP_GUARD } from '@nestjs/core';
import { ScheduleModule } from '@nestjs/schedule';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuditoriaModule } from './modules/auditoria/auditoria.module';
import { AuditInterceptor } from './modules/auditoria/infraestructure/interceptors/audit.interceptor';
import { AuthModule } from './modules/auth/auth.module';
import { CarpetaModule } from './modules/carpeta/carpeta.module';
import { DescuentosRfidModule } from './modules/descuentos-rfid/descuentos-rfid.module';
import { DocumentoModule } from './modules/documento/documento.module';
import { MetadatoDocumentoModule } from './modules/metadato-documento/metadato-documento.module';
import { PermisoDocumentoModule } from './modules/permiso-documento/permiso-documento.module';
import { UsersModule } from './modules/users/users.module';
import { VersionDocumentoModule } from './modules/version-documento/version-documento.module';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 20 }]),
    AuthModule,
    UsersModule,
    CarpetaModule,
    DescuentosRfidModule,
    DocumentoModule,
    VersionDocumentoModule,
    PermisoDocumentoModule,
    MetadatoDocumentoModule,
    AuditoriaModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: AuditInterceptor,
    },
  ],
})
export class AppModule {}
