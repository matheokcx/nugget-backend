import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { LessThan, Repository } from 'typeorm';
import {
  AuthenticationStorage,
  type SessionRecord,
  type SessionStore,
} from '@nestjs/authentication';
import { AuthSessionEntity } from '../entities/auth-session.entity';

@Injectable()
export class PgSessionStore implements SessionStore {
  constructor(
    @InjectRepository(AuthSessionEntity)
    private readonly repository: Repository<AuthSessionEntity>,
    storage: AuthenticationStorage,
  ) {
    storage.registerSource({ sessions: this });
  }

  async getSession(id: string): Promise<SessionRecord | undefined> {
    const row: AuthSessionEntity | null = await this.repository.findOneBy({
      id,
    });
    return row ? toSessionRecord(row) : undefined;
  }

  async createSession(record: SessionRecord): Promise<void> {
    await this.repository.delete({ expiresAt: LessThan(record.createdAt) });
    await this.repository.insert(
      this.repository.create({
        id: record.id,
        userId: record.userId,
        createdAt: record.createdAt,
        expiresAt: record.expiresAt,
        lastActiveAt: record.lastActiveAt,
        mfa: record.mfa ?? null,
        metadata: record.metadata ?? null,
      }),
    );
  }

  async touchSession(id: string, lastActiveAt: Date): Promise<void> {
    await this.repository.update(
      { id, lastActiveAt: LessThan(lastActiveAt) },
      { lastActiveAt },
    );
  }

  async deleteSession(id: string): Promise<boolean> {
    const { affected } = await this.repository.delete({ id });
    return !!affected;
  }

  async listUserSessions(userId: string): Promise<SessionRecord[]> {
    const rows: AuthSessionEntity[] = await this.repository.findBy({ userId });
    return rows.map(toSessionRecord);
  }

  async deleteUserSessions(userId: string): Promise<void> {
    await this.repository.delete({ userId });
  }
}

function toSessionRecord(row: AuthSessionEntity): SessionRecord {
  return {
    id: row.id,
    userId: row.userId,
    createdAt: row.createdAt,
    expiresAt: row.expiresAt,
    lastActiveAt: row.lastActiveAt,
    ...(row.mfa && { mfa: row.mfa }),
    ...(row.metadata && { metadata: row.metadata }),
  };
}
