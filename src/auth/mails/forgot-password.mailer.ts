import { Injectable } from '@nestjs/common';
import { Mailer, type Mailable } from '@nestjs/mail';
import {
  AuthenticationRegistry,
  PasswordResetHandler,
  PasswordResetLink,
} from '@nestjs/authentication';
import { UserService } from '../../user/user.service';
import { User } from '../../user/entities/user.entity';

@Injectable()
export class PasswordResetMail implements Mailable<PasswordResetLink> {
  render({ url }: PasswordResetLink) {
    return {
      subject: 'Nugget - Réinitialisez votre mot de passe',
      template: 'forgot-password',
      context: { url },
    };
  }
}

@Injectable()
export class PasswordResetMailer extends PasswordResetHandler {
  constructor(
    private userService: UserService,
    private mailer: Mailer,
    registry: AuthenticationRegistry,
  ) {
    super();
    registry.registerHandler('passwordReset', this);
  }

  async findUser(email: string) {
    const user: User | null = await this.userService.findOneForLogin(email);

    if (!user) {
      return null;
    }

    return {
      id: user.id.toString(),
      email: user.email,
      passwordHash: user.password,
    };
  }

  async send(link: PasswordResetLink): Promise<void> {
    await this.mailer.send(PasswordResetMail, { to: link.email, data: link });
  }

  async updatePassword(userId: string, passwordHash: string): Promise<void> {
    return await this.userService.updatePasswordHash(
      Number(userId),
      passwordHash,
    );
  }
}
