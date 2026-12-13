import { MigrationInterface, QueryRunner } from 'typeorm';

export class Migration1797034875149 implements MigrationInterface {
  name = 'Migration1797034875149';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "auth_email_tokens" ("id" character varying(128) NOT NULL, "purpose" character varying(32) NOT NULL, "user_id" character varying(64) NOT NULL, "email" character varying(150) NOT NULL, "fingerprint" character varying(128), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL, "expires_at" TIMESTAMP WITH TIME ZONE NOT NULL, CONSTRAINT "PK_f79cec7f9697a27ccb6b159e35c" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_83802db20ccb86c32efa2a9607" ON "auth_email_tokens"  ("user_id", "purpose") `,
    );
    await queryRunner.query(
      `CREATE TABLE "auth_refresh_tokens" ("id" character varying(128) NOT NULL, "family_id" character varying(128) NOT NULL, "user_id" character varying(64) NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL, "expires_at" TIMESTAMP WITH TIME ZONE NOT NULL, "family_expires_at" TIMESTAMP WITH TIME ZONE NOT NULL, "used_at" TIMESTAMP WITH TIME ZONE, "claims" jsonb, CONSTRAINT "PK_df6893d2063a4ea7bbf1eda31e5" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_044c20745eff448cbd0738cc4e" ON "auth_refresh_tokens"  ("family_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_f795ad14f31838e3ddc663ee15" ON "auth_refresh_tokens"  ("user_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "auth_revoked_token_families" ("family_id" character varying(128) NOT NULL, "revoked_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_7a49d73fcca2e90141a81825ed2" PRIMARY KEY ("family_id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "auth_sessions" ("id" character varying(128) NOT NULL, "user_id" character varying(64) NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL, "expires_at" TIMESTAMP WITH TIME ZONE NOT NULL, "last_active_at" TIMESTAMP WITH TIME ZONE NOT NULL, "mfa" character varying(16), "metadata" jsonb, CONSTRAINT "PK_641507381f32580e8479efc36cd" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_50ccaa6440288a06f0ba693ccc" ON "auth_sessions"  ("user_id") `,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX "public"."IDX_50ccaa6440288a06f0ba693ccc"`,
    );
    await queryRunner.query(`DROP TABLE "auth_sessions"`);
    await queryRunner.query(`DROP TABLE "auth_revoked_token_families"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_f795ad14f31838e3ddc663ee15"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_044c20745eff448cbd0738cc4e"`,
    );
    await queryRunner.query(`DROP TABLE "auth_refresh_tokens"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_83802db20ccb86c32efa2a9607"`,
    );
    await queryRunner.query(`DROP TABLE "auth_email_tokens"`);
  }
}
