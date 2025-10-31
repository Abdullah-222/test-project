import { MigrationInterface, QueryRunner } from "typeorm";

export class AddReviewersToPost1754000000000 implements MigrationInterface {
    name = 'AddReviewersToPost1754000000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "posts" ADD COLUMN "reviewers" jsonb NOT NULL DEFAULT '[]'`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "posts" DROP COLUMN "reviewers"`);
    }
}


