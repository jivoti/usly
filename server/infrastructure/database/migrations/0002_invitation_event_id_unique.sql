-- Phase 5 data integrity: one Invitation per Event (additive, non-destructive).
-- Precondition: no duplicate invitations.event_id rows (verify before apply).
-- Does not modify or delete invitation data.

DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM invitations
    GROUP BY event_id
    HAVING COUNT(*) > 1
  ) THEN
    RAISE EXCEPTION 'Cannot add UNIQUE(event_id): duplicate invitations exist for one or more events';
  END IF;
END $$;

ALTER TABLE "invitations"
  ADD CONSTRAINT "invitations_event_id_unique" UNIQUE ("event_id");
