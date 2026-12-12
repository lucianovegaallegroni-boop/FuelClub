import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import type { MarketplaceSettings } from '@fuel-club/shared';
import {
  isSupabaseAdminConfigured,
  isSupabaseConfigured,
} from './supabase/config';
import {
  createSupabaseAdminClient,
  createSupabaseServerClient,
} from './supabase/server';

const SETTINGS_FILE = resolve(process.cwd(), '.data/marketplace-settings.json');

const DEFAULT_SETTINGS: MarketplaceSettings = {
  defaultCommissionRate: 12,
  allowDirectShipping: true,
  allowHubFulfillment: true,
  requireProductApproval: true,
};

declare global {
  var __fuelClubMarketplaceSettings: MarketplaceSettings | undefined;
}

function loadLocalSettings(): MarketplaceSettings {
  if (globalThis.__fuelClubMarketplaceSettings) {
    return globalThis.__fuelClubMarketplaceSettings;
  }

  try {
    if (existsSync(SETTINGS_FILE)) {
      const raw = readFileSync(SETTINGS_FILE, 'utf8');
      const parsed = JSON.parse(raw) as Partial<MarketplaceSettings>;
      const merged: MarketplaceSettings = {
        defaultCommissionRate: Number(
          parsed.defaultCommissionRate ?? DEFAULT_SETTINGS.defaultCommissionRate,
        ),
        allowDirectShipping:
          parsed.allowDirectShipping ?? DEFAULT_SETTINGS.allowDirectShipping,
        allowHubFulfillment:
          parsed.allowHubFulfillment ?? DEFAULT_SETTINGS.allowHubFulfillment,
        requireProductApproval:
          parsed.requireProductApproval ?? DEFAULT_SETTINGS.requireProductApproval,
      };
      globalThis.__fuelClubMarketplaceSettings = merged;
      return merged;
    }
  } catch {
    // Fall back to defaults
  }

  persistLocalSettings(DEFAULT_SETTINGS);
  return DEFAULT_SETTINGS;
}

function persistLocalSettings(settings: MarketplaceSettings): void {
  globalThis.__fuelClubMarketplaceSettings = settings;
  try {
    mkdirSync(dirname(SETTINGS_FILE), { recursive: true });
    writeFileSync(SETTINGS_FILE, JSON.stringify(settings, null, 2), 'utf8');
  } catch {
    // Keep operating in memory
  }
}

export async function getMarketplaceSettings(): Promise<MarketplaceSettings> {
  if (isSupabaseConfigured()) {
    try {
      const client = isSupabaseAdminConfigured()
        ? createSupabaseAdminClient()
        : await createSupabaseServerClient();
      const { data, error } = await client
        .from('marketplace_settings')
        .select('*')
        .eq('id', 1)
        .single();

      if (!error && data) {
        return {
          defaultCommissionRate: Number(data.default_commission_rate ?? 12),
          allowDirectShipping: Boolean(data.allow_direct_shipping ?? true),
          allowHubFulfillment: Boolean(data.allow_hub_fulfillment ?? true),
          requireProductApproval: Boolean(data.require_product_approval ?? true),
        };
      }
    } catch {
      // Fall back to local settings
    }
  }

  return loadLocalSettings();
}

export async function updateMarketplaceSettings(
  patch: Partial<MarketplaceSettings>,
): Promise<MarketplaceSettings> {
  const current = await getMarketplaceSettings();
  const next: MarketplaceSettings = {
    defaultCommissionRate:
      patch.defaultCommissionRate !== undefined
        ? Math.min(50, Math.max(0, Number(patch.defaultCommissionRate)))
        : current.defaultCommissionRate,
    allowDirectShipping:
      patch.allowDirectShipping !== undefined
        ? Boolean(patch.allowDirectShipping)
        : current.allowDirectShipping,
    allowHubFulfillment:
      patch.allowHubFulfillment !== undefined
        ? Boolean(patch.allowHubFulfillment)
        : current.allowHubFulfillment,
    requireProductApproval:
      patch.requireProductApproval !== undefined
        ? Boolean(patch.requireProductApproval)
        : current.requireProductApproval,
  };

  // Prevent disabling both logistics options at once
  if (!next.allowDirectShipping && !next.allowHubFulfillment) {
    next.allowDirectShipping = true;
  }

  if (isSupabaseConfigured()) {
    try {
      const client = isSupabaseAdminConfigured()
        ? createSupabaseAdminClient()
        : await createSupabaseServerClient();
      await client.from('marketplace_settings').upsert({
        id: 1,
        default_commission_rate: next.defaultCommissionRate,
        allow_direct_shipping: next.allowDirectShipping,
        allow_hub_fulfillment: next.allowHubFulfillment,
        require_product_approval: next.requireProductApproval,
      });
    } catch {
      // Ignore if table not migrated yet
    }
  }

  persistLocalSettings(next);
  return next;
}
