-- Up Migration

-- When the feed stops keeping the price unless someone extends it: Reflector's `expires` for the
-- currency. NULL for a read that gave no price, and for every run stored before this column existed.
ALTER TABLE reference_sample
  ADD COLUMN expires_at TIMESTAMPTZ,
  ADD CONSTRAINT reference_sample_expires_only_when_ok CHECK (expires_at IS NULL OR status = 'ok');
