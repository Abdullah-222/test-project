import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateNavigationAndFooter1755000000000 implements MigrationInterface {
    name = 'CreateNavigationAndFooter1755000000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE TABLE "navigation_items" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "label" character varying NOT NULL,
                "url" character varying NOT NULL,
                "order" integer NOT NULL DEFAULT 0,
                "isActive" boolean NOT NULL DEFAULT true,
                "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
                CONSTRAINT "PK_navigation_items" PRIMARY KEY ("id")
            )
        `);

        await queryRunner.query(`
            CREATE TABLE "footer_content" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "section" character varying NOT NULL,
                "title" character varying,
                "content" text,
                "links" jsonb,
                "socialLinks" jsonb,
                "order" integer NOT NULL DEFAULT 0,
                "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
                CONSTRAINT "PK_footer_content" PRIMARY KEY ("id")
            )
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "footer_content"`);
        await queryRunner.query(`DROP TABLE "navigation_items"`);
    }
}


