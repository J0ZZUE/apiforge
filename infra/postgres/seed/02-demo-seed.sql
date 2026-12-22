-- APIForge Synthetic Demo Seed (2 isolated organizations)
-- Clearly labeled [DEMO] synthetic records for local evaluation and RLS verification.

INSERT INTO organization (id, slug, name, status)
VALUES
    ('11111111-1111-1111-1111-111111111111', 'acme', 'Acme Payments [DEMO]', 'ACTIVE'),
    ('22222222-2222-2222-2222-222222222222', 'nova', 'Nova Logistics [DEMO]', 'ACTIVE')
ON CONFLICT (id) DO NOTHING;

-- Org A (Acme)
SELECT set_config('app.current_org_id', '11111111-1111-1111-1111-111111111111', false);

INSERT INTO service (id, organization_id, slug, name, description, upstream_url, visibility, status)
VALUES (
    'aaaa1111-1111-1111-1111-111111111111',
    '11111111-1111-1111-1111-111111111111',
    'orders',
    'Orders API [DEMO]',
    'Synthetic order lifecycle service',
    'http://upstream-demo:80',
    'PUBLIC',
    'ACTIVE'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO api_version (id, organization_id, service_id, version_tag, lifecycle)
VALUES (
    'bbbb1111-1111-1111-1111-111111111111',
    '11111111-1111-1111-1111-111111111111',
    'aaaa1111-1111-1111-1111-111111111111',
    'v1',
    'PUBLISHED'
) ON CONFLICT (id) DO NOTHING;

-- Org B (Nova)
SELECT set_config('app.current_org_id', '22222222-2222-2222-2222-222222222222', false);

INSERT INTO service (id, organization_id, slug, name, description, upstream_url, visibility, status)
VALUES (
    'aaaa2222-2222-2222-2222-222222222222',
    '22222222-2222-2222-2222-222222222222',
    'tracking',
    'Shipment Tracking API [DEMO]',
    'Synthetic shipment tracking service',
    'http://upstream-demo:80',
    'PUBLIC',
    'ACTIVE'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO api_version (id, organization_id, service_id, version_tag, lifecycle)
VALUES (
    'bbbb2222-2222-2222-2222-222222222222',
    '22222222-2222-2222-2222-222222222222',
    'aaaa2222-2222-2222-2222-222222222222',
    'v1',
    'PUBLISHED'
) ON CONFLICT (id) DO NOTHING;
