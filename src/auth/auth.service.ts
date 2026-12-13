import { UserService } from '../user/user.service';
import { User } from '../user/entities/user.entity';
import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { LoginDto } from './dto/login.dto';
import { CreateUserDto } from '../user/dto/create-user.dto';
import {
  EmailVerificationService,
  PasswordHasher,
  PasswordResetService,
  SignInService,
} from '@nestjs/authentication';
import { ResetPasswordDto } from './dto/reset-password.dto';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UserService,
    private emailVerificationService: EmailVerificationService,
    private passwordHasher: PasswordHasher,
    private signInService: SignInService,
    private passwordResetService: PasswordResetService,
  ) {}

  async login(dto: LoginDto): Promise<User> {
    const user: User | null = await this.usersService.findOneForLogin(
      dto.email,
    );
    const hashedPassword: boolean = await this.passwordHasher.verify(
      dto.password,
      user?.password,
    );

    if (!user || !hashedPassword) {
      throw new UnauthorizedException();
    }

    return user;
  }

  async signup(dto: CreateUserDto): Promise<User> {
    const existingUser: boolean = await this.usersService.existsByEmail(
      dto.email,
    );

    if (existingUser) {
      throw new ConflictException();
    }

    const hashedPassword: string = await this.passwordHasher.hash(dto.password);
    const user: User = await this.usersService.create({
      ...dto,
      email: dto.email,
      password: hashedPassword,
    });
    await this.sendVerificationMail(user);
    await this.signInService.signIn(user.id.toString(), { method: 'password' });
    return user;
  }

  async sendVerificationMail(user: User): Promise<void> {
    if (user.emailVerified) {
      throw new ConflictException('Vôtre adresse mail est déjà vérifiée');
    }

    await this.emailVerificationService.send({
      id: user.id.toString(),
      email: user.email,
    });
  }

  async verifyEmail(token: string) {
    const verified = await this.emailVerificationService.verify(token);

    if (!verified) {
      throw new BadRequestException('Lien invalide ou expiré');
    }

    return verified;
  }

  async resetPassword(dto: ResetPasswordDto) {
    const result = await this.passwordResetService.reset(
      dto.token,
      dto.password,
      { signIn: true },
    );

    if (!result) {
      throw new BadRequestException('Lien invalide ou expiré');
    }

    return { mfaRequired: result.signedIn?.session.mfa === 'pending' };
  }
}
