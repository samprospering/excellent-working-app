-- RLS setup for prosPer (Excellently Running App)
-- Idempotent-ish script; run with: psql "$DATABASE_URL" -f prisma/rls_setup.sql

DO $$ BEGIN
  PERFORM 1;
END $$;

-- Functions to read app-local identifiers
CREATE OR REPLACE FUNCTION current_client_id()
RETURNS text STABLE LANGUAGE sql AS $$
  SELECT current_setting('app.client_id', true)
$$;

CREATE OR REPLACE FUNCTION current_user_id()
RETURNS text STABLE LANGUAGE sql AS $$
  SELECT current_setting('app.user_id', true)
$$;

-- Enable RLS on tenant-scoped tables
ALTER TABLE IF EXISTS "Product" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "Sale" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "SaleItem" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "ClientSecret" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "Client" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "User" ENABLE ROW LEVEL SECURITY;

-- Product: only rows for current tenant
DROP POLICY IF EXISTS product_isolation ON "Product";
CREATE POLICY product_isolation ON "Product"
  USING ("clientId" = current_client_id())
  WITH CHECK ("clientId" = current_client_id());

-- Sale: only rows for current tenant
DROP POLICY IF EXISTS sale_isolation ON "Sale";
CREATE POLICY sale_isolation ON "Sale"
  USING ("clientId" = current_client_id())
  WITH CHECK ("clientId" = current_client_id());

-- SaleItem: only if its sale belongs to current tenant
DROP POLICY IF EXISTS saleitem_isolation ON "SaleItem";
CREATE POLICY saleitem_isolation ON "SaleItem"
  USING (EXISTS (
    SELECT 1 FROM "Sale" s WHERE s."id" = "SaleItem"."saleId" AND s."clientId" = current_client_id()
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM "Sale" s WHERE s."id" = "SaleItem"."saleId" AND s."clientId" = current_client_id()
  ));

-- ClientSecret: only rows for current tenant
DROP POLICY IF EXISTS clientsecret_isolation ON "ClientSecret";
CREATE POLICY clientsecret_isolation ON "ClientSecret"
  USING ("clientId" = current_client_id())
  WITH CHECK ("clientId" = current_client_id());

-- Client: only the current tenant row
DROP POLICY IF EXISTS client_isolation ON "Client";
CREATE POLICY client_isolation ON "Client"
  USING ("id" = current_client_id())
  WITH CHECK ("id" = current_client_id());

-- User: only self can see/update own row (simple baseline)
DROP POLICY IF EXISTS user_self_access ON "User";
CREATE POLICY user_self_access ON "User"
  USING ("id" = current_user_id())
  WITH CHECK ("id" = current_user_id());


