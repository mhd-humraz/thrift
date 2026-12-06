import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useStoreSettings } from '@/hooks/useStoreSettings';
import { upsertStoreSetting } from '@/services/adminService';
import { useAuth } from '@/features/auth/AuthContext';
import { supabase } from '@/lib/supabase/client';
import { paiseToRupees, rupeesToPaise } from '@/utils/currency';

export function AdminAppearancePage() {
  const { data: settings } = useStoreSettings();
  const queryClient = useQueryClient();

  const [annText, setAnnText] = useState(settings?.announcement?.text ?? '');
  const [annEnabled, setAnnEnabled] = useState(settings?.announcement?.enabled ?? true);
  const [heroHeading, setHeroHeading] = useState(settings?.hero?.heading ?? 'NOT NEW.\nSTILL ICONIC.');
  const [heroSubtext, setHeroSubtext] = useState(settings?.hero?.subtext ?? '');
  const [heroImage, setHeroImage] = useState(settings?.hero?.image_url ?? '');

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await upsertStoreSetting('announcement', {
        enabled: annEnabled,
        text: annText,
        cta_text: 'SHOP NOW',
        cta_url: '/new-drops',
      });
      await upsertStoreSetting('hero', {
        heading: heroHeading,
        subtext: heroSubtext,
        primary_cta: 'SHOP THE DROP',
        secondary_cta: 'EXPLORE WHOLESALE',
        image_url: heroImage,
      });
      queryClient.invalidateQueries({ queryKey: ['store-settings-public'] });
      toast.success('Appearance updated');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Save failed');
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <h1 className="font-display text-3xl uppercase">Appearance</h1>
      <form onSubmit={handleSave} className="border border-[#101010] bg-white p-6 space-y-4">
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={annEnabled} onChange={(e) => setAnnEnabled(e.target.checked)} />
          Enable Announcement Bar
        </label>
        <div>
          <label className="font-mono text-xs uppercase block mb-1">Announcement Text</label>
          <input value={annText} onChange={(e) => setAnnText(e.target.value)} className="w-full px-3 py-2 border border-[#101010] text-sm" />
        </div>
        <div>
          <label className="font-mono text-xs uppercase block mb-1">Hero Heading</label>
          <textarea rows={2} value={heroHeading} onChange={(e) => setHeroHeading(e.target.value)} className="w-full px-3 py-2 border border-[#101010] text-sm" />
        </div>
        <div>
          <label className="font-mono text-xs uppercase block mb-1">Hero Subtext</label>
          <input value={heroSubtext} onChange={(e) => setHeroSubtext(e.target.value)} className="w-full px-3 py-2 border border-[#101010] text-sm" />
        </div>
        <div>
          <label className="font-mono text-xs uppercase block mb-1">Hero Image URL</label>
          <input value={heroImage} onChange={(e) => setHeroImage(e.target.value)} className="w-full px-3 py-2 border border-[#101010] text-sm font-mono" />
        </div>
        <button type="submit" className="px-6 py-3 bg-[#101010] text-[#C4FF45] font-heading text-xs uppercase">
          Save Appearance
        </button>
      </form>
    </div>
  );
}

export function AdminSettingsPage() {
  const { data: settings } = useStoreSettings();
  const queryClient = useQueryClient();

  const [whatsapp, setWhatsapp] = useState(settings?.contact?.whatsapp_number ?? '919000000000');
  const [email, setEmail] = useState(settings?.contact?.email ?? '');
  const [address, setAddress] = useState(settings?.contact?.address ?? '');
  const [shippingRupees, setShippingRupees] = useState(
    paiseToRupees(settings?.shipping?.flat_rate_paise ?? 7900)
  );
  const [maintenance, setMaintenance] = useState(settings?.store_status?.maintenance_mode ?? false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await upsertStoreSetting('contact', { whatsapp_number: whatsapp, email, address });
      await upsertStoreSetting('shipping', {
        flat_rate_paise: rupeesToPaise(shippingRupees),
        free_above_paise: settings?.shipping?.free_above_paise ?? 149900,
        coverage: settings?.shipping?.coverage ?? 'Pan-India shipping',
      });
      await upsertStoreSetting('store_status', {
        is_open: !maintenance,
        maintenance_mode: maintenance,
        maintenance_message: 'We are restocking the drop. Back shortly.',
      });
      queryClient.invalidateQueries({ queryKey: ['store-settings-public'] });
      toast.success('Store settings saved');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Save failed');
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <h1 className="font-display text-3xl uppercase">Store Settings</h1>
      <form onSubmit={handleSave} className="border border-[#101010] bg-white p-6 space-y-4">
        <div>
          <label className="font-mono text-xs uppercase block mb-1">Business WhatsApp Number (with country code)</label>
          <input value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} className="w-full px-3 py-2 border border-[#101010] text-sm font-mono" />
        </div>
        <div>
          <label className="font-mono text-xs uppercase block mb-1">Contact Email</label>
          <input value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3 py-2 border border-[#101010] text-sm" />
        </div>
        <div>
          <label className="font-mono text-xs uppercase block mb-1">Business Address</label>
          <input value={address} onChange={(e) => setAddress(e.target.value)} className="w-full px-3 py-2 border border-[#101010] text-sm" />
        </div>
        <div>
          <label className="font-mono text-xs uppercase block mb-1">Flat Shipping Rate (₹)</label>
          <input type="number" value={shippingRupees} onChange={(e) => setShippingRupees(Number(e.target.value))} className="w-40 px-3 py-2 border border-[#101010] text-sm font-mono" />
        </div>
        <label className="flex items-center gap-2 text-sm text-[#DC2626]">
          <input type="checkbox" checked={maintenance} onChange={(e) => setMaintenance(e.target.checked)} />
          Enable Maintenance Mode (hides storefront)
        </label>
        <button type="submit" className="px-6 py-3 bg-[#101010] text-[#C4FF45] font-heading text-xs uppercase">
          Save Settings
        </button>
      </form>
    </div>
  );
}

export function AdminProfilePage() {
  const { user, profile, refreshProfile } = useAuth();
  const [fullName, setFullName] = useState(profile?.full_name ?? '');

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const { error } = await supabase.from('profiles').update({ full_name: fullName }).eq('id', user.id);
    if (error) return toast.error(error.message);
    await refreshProfile();
    toast.success('Profile updated');
  };

  return (
    <div className="max-w-xl space-y-6">
      <h1 className="font-display text-3xl uppercase">Admin Profile</h1>
      <form onSubmit={handleSave} className="border border-[#101010] bg-white p-6 space-y-4">
        <p className="font-mono text-xs text-[#737373]">Email: {user?.email}</p>
        <p className="font-mono text-xs text-[#737373]">Role: {profile?.role}</p>
        <div>
          <label className="font-mono text-xs uppercase block mb-1">Full Name</label>
          <input value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full px-3 py-2 border border-[#101010] text-sm" />
        </div>
        <button type="submit" className="px-6 py-3 bg-[#101010] text-[#C4FF45] font-heading text-xs uppercase">
          Update Profile
        </button>
      </form>
    </div>
  );
}
