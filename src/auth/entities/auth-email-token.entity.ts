import { Column, Entity, Index, PrimaryColumn } from 'typeorm';
import type { EmailTokenPurpose } from '@nestjs/authentication';

@Entity('auth_email_tokens')
@Index(['userId', 'purpose'])
export class AuthEmailTokenEntity {
  @PrimaryColumn({ type: 'varchar', length: 128 })
  id: string;

  @Column({ type: 'varchar', length: 32 })
  purpose: EmailTokenPurpose;

  @Column({ name: 'user_id', type: 'varchar', length: 64 })
  userId: string;

  @Column({ type: 'varchar', length: 150 })
  email: string;

  @Column({ type: 'varchar', length: 128, nullable: true })
  fingerprint: string | null;

  @Column({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @Column({ name: 'expires_at', type: 'timestamptz' })
  expiresAt: Date;
}
