-- Phase 5: Invitation Builder presentation columns (additive, non-destructive).
ALTER TABLE "invitations" ADD COLUMN IF NOT EXISTS "template_slug" varchar(64) DEFAULT 'classic-warm' NOT NULL;
ALTER TABLE "invitations" ADD COLUMN IF NOT EXISTS "config" jsonb DEFAULT '{}'::jsonb NOT NULL;
ALTER TABLE "invitations" ALTER COLUMN "status" SET DEFAULT 'draft';
