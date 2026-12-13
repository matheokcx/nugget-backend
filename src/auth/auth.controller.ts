import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { CreateUserDto } from '../user/dto/create-user.dto';
import {
  CurrentUser,
  PasswordResetService,
  Public,
  SignInService,
  TokenPair,
  TokenService,
} from '@nestjs/authentication';
import { User } from '../user/entities/user.entity';
import { EmailDto } from './dto/email.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { TokenDto } from './dto/token.dto';

@Controller('auth')
export class AuthController {
  constructor(
    private authService: AuthService,
    private signInService: SignInService,
    private passwordResetService: PasswordResetService,
    private tokenService: TokenService,
  ) {}

  @Public()
  @Post('signup')
  async signUp(@Body() dto: CreateUserDto): Promise<User> {
    return await this.authService.signup(dto);
  }

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async signIn(@Body() dto: LoginDto) {
    const user = await this.authService.login(dto);
    const { session } = await this.signInService.signIn(user.id.toString(), {
      method: 'password',
    });
    return { mfaRequired: session.mfa === 'pending' };
  }

  @Public()
  @Post('sign-out')
  @HttpCode(HttpStatus.NO_CONTENT)
  async signOut() {
    if (!(await this.signInService.signOut())) {
      throw new UnauthorizedException();
    }
  }

  @Get('profile')
  getProfile(@CurrentUser() user: User): User {
    return user;
  }

  @Public()
  @Post('email/verify')
  @HttpCode(HttpStatus.OK)
  async verifyEmail(@Body() dto: TokenDto) {
    const verified = await this.authService.verifyEmail(dto.token);
    return { email: verified.email, emailVerified: true };
  }

  @Post('email/verification')
  @HttpCode(HttpStatus.ACCEPTED)
  async resendVerificationMail(@CurrentUser() user: User): Promise<void> {
    await this.authService.sendVerificationMail(user);
  }

  @Public()
  @Post('password/forgot')
  @HttpCode(HttpStatus.ACCEPTED)
  forgotPassword(@Body() dto: EmailDto): void {
    this.passwordResetService.request(dto.email);
  }

  @Public()
  @Post('password/reset')
  @HttpCode(HttpStatus.OK)
  async resetPassword(@Body() dto: ResetPasswordDto) {
    return await this.authService.resetPassword(dto);
  }

  @Public()
  @Post('token')
  @HttpCode(HttpStatus.OK)
  async issueToken(@Body() dto: LoginDto): Promise<TokenPair> {
    const user: User = await this.authService.login(dto);
    return this.tokenService.issue(user.id.toString(), {
      method: 'password',
      claims: { amr: ['pwd'] },
    });
  }

  @Public()
  @Post('token/refresh')
  @HttpCode(HttpStatus.OK)
  refreshToken(@Body() dto: TokenDto) {
    return this.tokenService.refresh(dto.token);
  }

  @Public()
  @Post('token/revoke')
  @HttpCode(204)
  async revokeToken(@Body() dto: TokenDto) {
    await this.tokenService.revoke(dto.token);
  }
}
