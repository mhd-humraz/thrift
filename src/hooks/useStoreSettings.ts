import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase/client';
import type { StoreSettingsMap } from '@/types/domain';

const DEFAULT_SETTINGS: StoreSettingsMap = {
  brand: {
    name: 'Thrift Brands',
    tagline: 'NOT NEW. STILL ICONIC.',
    instagram_url: 'https://www.instagram.com/thriftbrand.s_/',
    logo_path: '',
  },
  contact: {
    whatsapp_number: '919000000000',
    email: 'hello@thriftbrands.example',
    address: 'Configure your business address in Admin Settings',
  },
  announcement: {
    enabled: true,
    text: 'FRESH VINTAGE DROP LIVE — WHOLESALE BUNDLES AVAILABLE — ORDER VIA WHATSAPP',
    cta_text: 'SHOP NOW',
    cta_url: '/new-drops',
  },
  hero: {
    heading: 'NOT NEW.\nSTILL ICONIC.',
    subtext: 'Discover curated streetwear, vintage finds and affordable fashion.',
    primary_cta: 'SHOP THE DROP',
    secondary_cta: 'EXPLORE WHOLESALE',
    image_url:
      'https://images.unsplash.com/photo-1523398002811-999ca8dec234?auto=format&fit=crop&w=1600&q=80',
  },
  shipping: {
    flat_rate_paise: 7900,
    free_above_paise: 149900,
    coverage: 'Pan-India shipping available (configure exact rates in Admin Settings)',
  },
  budget_ranges: [
    { label: 'Under ₹299', max_paise: 29900 },
    { label: 'Under ₹499', max_paise: 49900 },
    { label: 'Under ₹999', max_paise: 99900 },
    { label: 'Premium Finds', min_paise: 100000 },
  ],
  policies: {
    return_policy: 'Configure your store return policy in Admin Settings.',
    privacy_policy: 'Configure your store privacy policy in Admin Settings.',
    terms: 'Configure your store terms and conditions in Admin Settings.',
  },
  store_status: {
    is_open: true,
    maintenance_mode: false,
    maintenance_message: 'We are restocking the drop. Back shortly.',
  },
};

export function useStoreSettings() {
  return useQuery({
    queryKey: ['store-settings-public'],
    queryFn: async (): Promise<StoreSettingsMap> => {
      const { data, error } = await supabase
        .from('store_settings')
        .select('setting_key, setting_value')
        .eq('is_public', true);

      if (error || !data) {
        return DEFAULT_SETTINGS;
      }

      const merged: Record<string, unknown> = { ...DEFAULT_SETTINGS };
      for (const row of data) {
        merged[row.setting_key] = row.setting_value;
      }
      return merged as StoreSettingsMap;
    },
    staleTime: 60_000,
  });
}
