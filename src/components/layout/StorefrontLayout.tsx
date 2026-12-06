import { Outlet } from 'react-router-dom';
import { AnnouncementBar } from './AnnouncementBar';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { CartDrawer } from '@/components/cart/CartDrawer';
import { ProductQuickViewModal } from '@/components/product/ProductQuickViewModal';
import { useStoreSettings } from '@/hooks/useStoreSettings';

export function StorefrontLayout() {
  const { data: settings } = useStoreSettings();
  const maintenance = settings?.store_status?.maintenance_mode;

  if (maintenance) {
    return (
      <div className="min-h-screen bg-[#101010] text-[#F5F3ED] flex items-center justify-center p-6">
        <div className="max-w-lg border-2 border-[#C4FF45] p-8 text-center space-y-4">
          <p className="font-mono text-xs uppercase tracking-widest text-[#C4FF45]">
            Thrift Brands
          </p>
          <h1 className="font-display text-4xl uppercase">Restocking The Drop</h1>
          <p className="text-sm text-[#D9D9D9]">
            {settings?.store_status?.maintenance_message ||
              'We are updating inventory and will be right back.'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F3ED] text-[#101010] grain-overlay">
      <AnnouncementBar />
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <CartDrawer />
      <ProductQuickViewModal />
    </div>
  );
}
