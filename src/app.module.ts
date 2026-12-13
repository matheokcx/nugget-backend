import { ClassSerializerInterceptor, Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserModule } from './user/user.module';
import { DataSource } from 'typeorm';
import { AuthModule } from './auth/auth.module';
import { APP_INTERCEPTOR, APP_GUARD } from '@nestjs/core';
import { readFileSync } from 'node:fs';
import { FileTemplateEngine, MailModule, SmtpTransport } from '@nestjs/mail';
import {
  ThrottlerModule,
  ThrottlerGuard,
  minutes,
  normalizeIp,
} from '@nestjs/throttler';
import { AuthenticationModule } from '@nestjs/authentication';
import { SavedContentsModule } from './content/saved-contents/saved-contents.module';
import { SummariesModule } from './content/summaries/summaries.module';

function accountEmail(req: { body?: { email?: string } }): string {
  const email: string | undefined = req.body?.email;
  return email ? email.trim().normalize('NFC').toLowerCase() : '';
}

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: ['.env', '.env.local'],
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get('DB_HOST'),
        port: configService.get('DB_PORT'),
        username: configService.get('DB_USER'),
        password: configService.get('DB_PASSWORD'),
        database: configService.get('DB_NAME'),
        autoLoadEntities: true,
        synchronize: false,
        migrations: [__dirname + '/migrations/**/*{.js,.ts}'],
      }),
      inject: [ConfigService],
    }),
    MailModule.forRootAsync({
      useFactory: () => ({
        transport: new SmtpTransport({
          url: process.env.SMTP_URL,
          pool: true,
          ...(process.env.SMTP_CA_FILE && {
            tls: {
              ca: readFileSync(process.env.SMTP_CA_FILE),
            },
          }),
        }),
        templates: new FileTemplateEngine({
          dir: __dirname + '/mail/templates',
          layout: 'layout',
          cache: process.env.NODE_ENV === 'production',
        }),
        from: 'Nugget <nugget@no-reply.com>',
      }),
    }),
    AuthenticationModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        session: {
          absoluteTtl: '14d',
          idleTtl: '3d',
          trustedOrigins: [configService.get('APP_URL') ?? ''],
        },
        accessToken: {
          key: configService.get('JWT_SECRET')!,
          issuer: 'https://api.example.com',
          audience: 'mobile-app',
          ttl: '15m',
        },
        emailVerification: {
          url: `${configService.get('APP_URL')}/verify-email`,
        },
        passwordReset: {
          url: `${configService.get('APP_URL')}/reset-password`,
        },
      }),
      inject: [ConfigService],
    }),
    ThrottlerModule.forRoot([
      { name: 'default', ttl: minutes(1), limit: 100 },
      {
        name: 'account',
        ttl: minutes(15),
        limit: 5,
        skipIf: (context) => !accountEmail(context.switchToHttp().getRequest()),
        getTracker: (request) =>
          `${accountEmail(request)}|${normalizeIp(request.ip as string)}`,
      },
    ]),
    UserModule,
    AuthModule,
    SavedContentsModule,
    SummariesModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_INTERCEPTOR,
      useClass: ClassSerializerInterceptor,
    },
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {
  constructor(private dataSource: DataSource) {}
}
