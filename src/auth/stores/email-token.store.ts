import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DeleteResult, LessThanOrEqual, Repository } from 'typeorm';
import {
  AuthenticationStorage,
  type EmailTokenPurpose,
  type EmailTokenRecord,
  type EmailTokenStore,
} from '@nestjs/authentication';
import { AuthEmailTokenEntity } from '../entities/auth-email-token.entity';

interface EmailTokenRow {
  id: string;
  purpose: EmailTokenPurpose;
  user_id: string;
  email: string;
  fingerprint: string | null;
  created_at: Date;
  expires_at: Date;
}

@Injectable()
export class PgEmailTokenStore implements EmailTokenStore {
  constructor(
    @InjectRepository(AuthEmailTokenEntity)
    private readonly repository: Repository<AuthEmailTokenEntity>,
    storage: AuthenticationStorage,
  ) {
    storage.registerSource({ emailTokens: this });
  }

  async saveEmailToken(record: EmailTokenRecord): Promise<void> {
    await this.repository.delete({
      expiresAt: LessThanOrEqual(record.createdAt),
    });
    await this.repository.insert({
      id: record.id,
      purpose: record.purpose,
      userId: record.userId,
      email: record.email,
      fingerprint: record.fingerprint ?? null,
      createdAt: record.createdAt,
      expiresAt: record.expiresAt,
    });
  }

  async consumeEmailToken(
    id: string,
    purpose: EmailTokenPurpose,
  ): Promise<EmailTokenRecord | undefined> {
    const result: DeleteResult = await this.repository
      .createQueryBuilder()
      .delete()
      .where('id = :id AND purpose = :purpose', { id, purpose })
      .returning('*')
      .execute();
    const row: EmailTokenRow | undefined = (result.raw as EmailTokenRow[])[0];

    if (!row) {
      return undefined;
    }

    return {
      id: row.id,
      purpose: row.purpose,
      userId: row.user_id,
      email: row.email,
      createdAt: row.created_at,
      expiresAt: row.expires_at,
      ...(row.fingerprint && { fingerprint: row.fingerprint }),
    };
  }

  async deleteUserEmailTokens(
    userId: string,
    purpose: EmailTokenPurpose,
  ): Promise<void> {
    await this.repository.delete({ userId, purpose });
  }
}
