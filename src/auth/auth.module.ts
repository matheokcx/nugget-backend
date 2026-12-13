import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { UserModule } from '../user/user.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../user/entities/user.entity';
import { SessionAuth } from './session-auth';
import { EmailVerificationMailer } from './mails/email-verification.mailer';
import { PasswordResetMailer } from './mails/forgot-password.mailer';
import { JwtAuthProvider } from './jwt-auth.provider';
import { AuthSessionEntity } from './entities/auth-session.entity';
import { AuthRefreshTokenEntity } from './entities/auth-refresh-token.entity';
import { AuthRevokedTokenFamilyEntity } from './entities/auth-revoked-token-family.entity';
import { AuthEmailTokenEntity } from './entities/auth-email-token.entity';
import { PgSessionStore } from './stores/session.store';
import { PgRefreshTokenStore } from './stores/refresh-token.store';
import { PgEmailTokenStore } from './stores/email-token.store';

@Module({
  controllers: [AuthController],
  providers: [
    AuthService,
    SessionAuth,
    EmailVerificationMailer,
    PasswordResetMailer,
    JwtAuthProvider,
    PgSessionStore,
    PgRefreshTokenStore,
    PgEmailTokenStore,
  ],
  imports: [
    UserModule,
    TypeOrmModule.forFeature([
      User,
      AuthSessionEntity,
      AuthRefreshTokenEntity,
      AuthRevokedTokenFamilyEntity,
      AuthEmailTokenEntity,
    ]),
  ],
  exports: [AuthService],
})
export class AuthModule {}
