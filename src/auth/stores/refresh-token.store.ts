import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, LessThan, Repository } from 'typeorm';
import {
  AuthenticationStorage,
  type RefreshTokenRecord,
  type RefreshTokenStore,
} from '@nestjs/authentication';
import { AuthRefreshTokenEntity } from '../entities/auth-refresh-token.entity';
import { AuthRevokedTokenFamilyEntity } from '../entities/auth-revoked-token-family.entity';

@Injectable()
export class PgRefreshTokenStore implements RefreshTokenStore {
  constructor(
    @InjectRepository(AuthRefreshTokenEntity)
    private readonly tokens: Repository<AuthRefreshTokenEntity>,
    @InjectRepository(AuthRevokedTokenFamilyEntity)
    private readonly revokedFamilies: Repository<AuthRevokedTokenFamilyEntity>,
    storage: AuthenticationStorage,
  ) {
    storage.registerSource({ refreshTokens: this });
  }

  async getRefreshToken(id: string): Promise<RefreshTokenRecord | undefined> {
    const row: AuthRefreshTokenEntity | null = await this.tokens.findOneBy({
      id,
    });

    if (!row) {
      return undefined;
    }

    return {
      id: row.id,
      familyId: row.familyId,
      userId: row.userId,
      createdAt: row.createdAt,
      expiresAt: row.expiresAt,
      familyExpiresAt: row.familyExpiresAt,
      ...(row.usedAt && { usedAt: row.usedAt }),
      ...(row.claims && { claims: row.claims }),
    };
  }

  async saveRefreshToken(record: RefreshTokenRecord): Promise<void> {
    await this.tokens.delete({ familyExpiresAt: LessThan(record.createdAt) });
    await this.tokens.insert(
      this.tokens.create({
        id: record.id,
        familyId: record.familyId,
        userId: record.userId,
        createdAt: record.createdAt,
        expiresAt: record.expiresAt,
        familyExpiresAt: record.familyExpiresAt,
        usedAt: record.usedAt ?? null,
        claims: record.claims ?? null,
      }),
    );
  }

  async markRefreshTokenUsed(id: string, at: Date): Promise<boolean> {
    const { affected } = await this.tokens.update(
      { id, usedAt: IsNull() },
      { usedAt: at },
    );
    return affected === 1;
  }

  async revokeRefreshTokenFamily(familyId: string): Promise<void> {
    await this.revokedFamilies
      .createQueryBuilder()
      .insert()
      .values({ familyId })
      .orIgnore()
      .execute();
  }

  async isRefreshTokenFamilyRevoked(familyId: string): Promise<boolean> {
    return await this.revokedFamilies.existsBy({ familyId });
  }

  async revokeUserRefreshTokens(userId: string): Promise<void> {
    await this.revokedFamilies.query(
      `INSERT INTO "auth_revoked_token_families" ("family_id")
       SELECT DISTINCT "family_id" FROM "auth_refresh_tokens" WHERE "user_id" = $1
       ON CONFLICT DO NOTHING`,
      [userId],
    );
  }
}
