import { CreateDateColumn, Entity, PrimaryColumn } from 'typeorm';

@Entity('auth_revoked_token_families')
export class AuthRevokedTokenFamilyEntity {
  @PrimaryColumn({ name: 'family_id', type: 'varchar', length: 128 })
  familyId: string;

  @CreateDateColumn({ name: 'revoked_at', type: 'timestamptz' })
  revokedAt: Date;
}
