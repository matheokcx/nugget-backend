import { MigrationInterface, QueryRunner } from 'typeorm';

export class Migration1797201060675 implements MigrationInterface {
  name = 'Migration1797201060675';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "summaries" ("id" SERIAL NOT NULL, "summary" text NOT NULL, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "savedContentId" integer, CONSTRAINT "PK_448e2a87db98ce2a6ee8946f392" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."saved_contents_platform_enum" AS ENUM('INSTAGRAM', 'TIKTOK')`,
    );
    await queryRunner.query(
      `CREATE TABLE "saved_contents" ("id" SERIAL NOT NULL, "url" character varying NOT NULL, "platform" "public"."saved_contents_platform_enum" NOT NULL, "duration" integer NOT NULL, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "userId" integer, CONSTRAINT "PK_315c06098c2a921330b1bf41931" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `ALTER TABLE "summaries" ADD CONSTRAINT "FK_7f7ddf9db3981ded86cf0e7c678" FOREIGN KEY ("savedContentId") REFERENCES "saved_contents"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "saved_contents" ADD CONSTRAINT "FK_9451ae98af7b42a1352e3b5d9cb" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "saved_contents" DROP CONSTRAINT "FK_9451ae98af7b42a1352e3b5d9cb"`,
    );
    await queryRunner.query(
      `ALTER TABLE "summaries" DROP CONSTRAINT "FK_7f7ddf9db3981ded86cf0e7c678"`,
    );
    await queryRunner.query(`DROP TABLE "saved_contents"`);
    await queryRunner.query(
      `DROP TYPE "public"."saved_contents_platform_enum"`,
    );
    await queryRunner.query(`DROP TABLE "summaries"`);
  }
}
