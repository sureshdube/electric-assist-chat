import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1234567890123 implements MigrationInterface {
  name = 'InitialSchema1234567890123';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create users table
    await queryRunner.query(`
      CREATE TYPE "user_role" AS ENUM('customer', 'admin');
      CREATE TABLE "users" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        "phone" varchar UNIQUE NOT NULL,
        "email" varchar,
        "name" varchar,
        "address" varchar,
        "role" "user_role" NOT NULL DEFAULT 'customer',
        "passwordHash" varchar,
        "otpCode" varchar,
        "otpExpiry" timestamp,
        "isVerified" boolean NOT NULL DEFAULT false,
        "createdAt" timestamp NOT NULL DEFAULT now(),
        "updatedAt" timestamp NOT NULL DEFAULT now()
      );
    `);

    // Create chats table
    await queryRunner.query(`
      CREATE TABLE "chats" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        "title" varchar NOT NULL,
        "userId" uuid NOT NULL,
        "isEscalated" boolean NOT NULL DEFAULT false,
        "escalationReason" varchar,
        "createdAt" timestamp NOT NULL DEFAULT now(),
        CONSTRAINT "FK_chats_userId" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE
      );
    `);

    // Create chat_messages table
    await queryRunner.query(`
      CREATE TYPE "message_sender" AS ENUM('user', 'system');
      CREATE TABLE "chat_messages" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        "chatId" uuid NOT NULL,
        "content" text NOT NULL,
        "sender" "message_sender" NOT NULL,
        "attachmentPath" varchar,
        "attachmentName" varchar,
        "isUnsatisfactory" boolean NOT NULL DEFAULT false,
        "createdAt" timestamp NOT NULL DEFAULT now(),
        CONSTRAINT "FK_chat_messages_chatId" FOREIGN KEY ("chatId") REFERENCES "chats"("id") ON DELETE CASCADE
      );
    `);

    // Create faqs table
    await queryRunner.query(`
      CREATE TABLE "faqs" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        "question" text NOT NULL,
        "answer" text NOT NULL,
        "keywords" text[] DEFAULT '{}',
        "isActive" boolean NOT NULL DEFAULT true,
        "createdById" uuid NOT NULL,
        "createdAt" timestamp NOT NULL DEFAULT now(),
        "updatedAt" timestamp NOT NULL DEFAULT now(),
        CONSTRAINT "FK_faqs_createdById" FOREIGN KEY ("createdById") REFERENCES "users"("id")
      );
    `);

    // Create orders table
    await queryRunner.query(`
      CREATE TYPE "order_status" AS ENUM('pending', 'confirmed', 'shipped', 'delivered', 'cancelled');
      CREATE TABLE "orders" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        "orderNumber" varchar UNIQUE NOT NULL,
        "userId" uuid NOT NULL,
        "scooterModel" varchar NOT NULL,
        "scooterColor" varchar NOT NULL,
        "amount" decimal(10,2) NOT NULL,
        "status" "order_status" NOT NULL DEFAULT 'pending',
        "expectedDeliveryDate" timestamp,
        "trackingNumber" varchar,
        "shippingAddress" text,
        "createdAt" timestamp NOT NULL DEFAULT now(),
        "updatedAt" timestamp NOT NULL DEFAULT now(),
        CONSTRAINT "FK_orders_userId" FOREIGN KEY ("userId") REFERENCES "users"("id")
      );
    `);

    // Create tickets table
    await queryRunner.query(`
      CREATE TYPE "ticket_status" AS ENUM('open', 'in_progress', 'resolved', 'closed');
      CREATE TYPE "ticket_priority" AS ENUM('low', 'medium', 'high', 'urgent');
      CREATE TABLE "tickets" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        "ticketNumber" varchar UNIQUE NOT NULL,
        "subject" varchar NOT NULL,
        "description" text NOT NULL,
        "status" "ticket_status" NOT NULL DEFAULT 'open',
        "priority" "ticket_priority" NOT NULL DEFAULT 'medium',
        "userId" uuid NOT NULL,
        "orderId" uuid,
        "attachmentPath" varchar,
        "attachmentName" varchar,
        "adminNotes" text,
        "createdAt" timestamp NOT NULL DEFAULT now(),
        "updatedAt" timestamp NOT NULL DEFAULT now(),
        CONSTRAINT "FK_tickets_userId" FOREIGN KEY ("userId") REFERENCES "users"("id"),
        CONSTRAINT "FK_tickets_orderId" FOREIGN KEY ("orderId") REFERENCES "orders"("id")
      );
    `);

    // Create indexes
    await queryRunner.query(`CREATE INDEX "IDX_users_phone" ON "users"("phone");`);
    await queryRunner.query(`CREATE INDEX "IDX_users_email" ON "users"("email");`);
    await queryRunner.query(`CREATE INDEX "IDX_chats_userId" ON "chats"("userId");`);
    await queryRunner.query(`CREATE INDEX "IDX_chat_messages_chatId" ON "chat_messages"("chatId");`);
    await queryRunner.query(`CREATE INDEX "IDX_orders_userId" ON "orders"("userId");`);
    await queryRunner.query(`CREATE INDEX "IDX_orders_orderNumber" ON "orders"("orderNumber");`);
    await queryRunner.query(`CREATE INDEX "IDX_tickets_userId" ON "tickets"("userId");`);
    await queryRunner.query(`CREATE INDEX "IDX_tickets_orderId" ON "tickets"("orderId");`);
    await queryRunner.query(`CREATE INDEX "IDX_tickets_ticketNumber" ON "tickets"("ticketNumber");`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "tickets"`);
    await queryRunner.query(`DROP TABLE "orders"`);
    await queryRunner.query(`DROP TABLE "faqs"`);
    await queryRunner.query(`DROP TABLE "chat_messages"`);
    await queryRunner.query(`DROP TABLE "chats"`);
    await queryRunner.query(`DROP TABLE "users"`);
    await queryRunner.query(`DROP TYPE "ticket_priority"`);
    await queryRunner.query(`DROP TYPE "ticket_status"`);
    await queryRunner.query(`DROP TYPE "order_status"`);
    await queryRunner.query(`DROP TYPE "message_sender"`);
    await queryRunner.query(`DROP TYPE "user_role"`);
  }
}