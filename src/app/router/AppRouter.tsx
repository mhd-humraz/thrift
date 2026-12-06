import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { StorefrontLayout } from '@/components/layout/StorefrontLayout';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { ProtectedRoute } from '@/components/common/ProtectedRoute';

import { HomePage } from '@/pages/storefront/HomePage';
import { ShopPage } from '@/pages/storefront/ShopPage';
import { NewDropsPage } from '@/pages/storefront/NewDropsPage';
import { CollectionsPage } from '@/pages/storefront/CollectionsPage';
import { CollectionDetailPage } from '@/pages/storefront/CollectionDetailPage';
import { CategoryPage } from '@/pages/storefront/CategoryPage';
import { ProductDetailPage } from '@/pages/storefront/ProductDetailPage';
import { WholesalePage } from '@/pages/storefront/WholesalePage';
import { SearchPage } from '@/pages/storefront/SearchPage';
import { WishlistPage } from '@/pages/storefront/WishlistPage';
import { CartPage } from '@/pages/storefront/CartPage';
import { CheckoutPage } from '@/pages/storefront/CheckoutPage';
import { OrderSuccessPage } from '@/pages/storefront/OrderSuccessPage';
import {
  AboutPage,
  ContactPage,
  FaqPage,
  PolicyPage,
  SizeGuidePage,
} from '@/pages/storefront/InfoPages';
import { NotFoundPage } from '@/pages/storefront/NotFoundPage';

// Lazy-loaded Admin routes for optimal storefront bundle size
const AdminLoginPage = lazy(() =>
  import('@/pages/admin/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage }))
);
const AdminDashboardPage = lazy(() =>
  import('@/pages/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);
const AdminProductsPage = lazy(() =>
  import('@/pages/admin/AdminProductsPage').then((m) => ({ default: m.AdminProductsPage }))
);
const AdminProductFormPage = lazy(() =>
  import('@/pages/admin/AdminProductFormPage').then((m) => ({ default: m.AdminProductFormPage }))
);
const AdminCategoriesPage = lazy(() =>
  import('@/pages/admin/AdminCategoriesPage').then((m) => ({ default: m.AdminCategoriesPage }))
);
const AdminCollectionsPage = lazy(() =>
  import('@/pages/admin/AdminCollectionsPage').then((m) => ({ default: m.AdminCollectionsPage }))
);
const AdminInventoryPage = lazy(() =>
  import('@/pages/admin/AdminInventoryPage').then((m) => ({ default: m.AdminInventoryPage }))
);
const AdminOrdersPage = lazy(() =>
  import('@/pages/admin/AdminOrdersPage').then((m) => ({ default: m.AdminOrdersPage }))
);
const AdminOrderDetailPage = lazy(() =>
  import('@/pages/admin/AdminOrderDetailPage').then((m) => ({ default: m.AdminOrderDetailPage }))
);
const AdminWholesalePage = lazy(() =>
  import('@/pages/admin/AdminWholesaleAndEnquiriesPages').then((m) => ({
    default: m.AdminWholesalePage,
  }))
);
const AdminEnquiriesPage = lazy(() =>
  import('@/pages/admin/AdminWholesaleAndEnquiriesPages').then((m) => ({
    default: m.AdminEnquiriesPage,
  }))
);
const AdminDiscountsPage = lazy(() =>
  import('@/pages/admin/AdminDiscountsAndMediaPages').then((m) => ({
    default: m.AdminDiscountsPage,
  }))
);
const AdminMediaPage = lazy(() =>
  import('@/pages/admin/AdminDiscountsAndMediaPages').then((m) => ({ default: m.AdminMediaPage }))
);
const AdminAnalyticsPage = lazy(() =>
  import('@/pages/admin/AdminAnalyticsPage').then((m) => ({ default: m.AdminAnalyticsPage }))
);
const AdminAppearancePage = lazy(() =>
  import('@/pages/admin/AdminAppearanceAndSettingsPages').then((m) => ({
    default: m.AdminAppearancePage,
  }))
);
const AdminSettingsPage = lazy(() =>
  import('@/pages/admin/AdminAppearanceAndSettingsPages').then((m) => ({
    default: m.AdminSettingsPage,
  }))
);
const AdminProfilePage = lazy(() =>
  import('@/pages/admin/AdminAppearanceAndSettingsPages').then((m) => ({
    default: m.AdminProfilePage,
  }))
);

function AdminSuspenseFallback() {
  return (
    <div className="min-h-screen bg-[#F5F3ED] flex items-center justify-center font-mono text-xs uppercase">
      Loading Admin Module...
    </div>
  );
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Customer Storefront Routes */}
        <Route element={<StorefrontLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/shop" element={<ShopPage />} />
          <Route path="/new-drops" element={<NewDropsPage />} />
          <Route path="/collections" element={<CollectionsPage />} />
          <Route path="/collections/:slug" element={<CollectionDetailPage />} />
          <Route path="/category/:slug" element={<CategoryPage />} />
          <Route path="/product/:slug" element={<ProductDetailPage />} />
          <Route path="/wholesale" element={<WholesalePage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/wishlist" element={<WishlistPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/order-success" element={<OrderSuccessPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/faq" element={<FaqPage />} />
          <Route path="/size-guide" element={<SizeGuidePage />} />
          <Route path="/shipping-policy" element={<PolicyPage type="shipping" title="Shipping Policy" />} />
          <Route path="/return-policy" element={<PolicyPage type="return" title="Return Policy" />} />
          <Route path="/privacy-policy" element={<PolicyPage type="privacy" title="Privacy Policy" />} />
          <Route path="/terms" element={<PolicyPage type="terms" title="Terms & Conditions" />} />
          <Route path="/404" element={<NotFoundPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>

        {/* Admin Auth */}
        <Route
          path="/admin/login"
          element={
            <Suspense fallback={<AdminSuspenseFallback />}>
              <AdminLoginPage />
            </Suspense>
          }
        />

        {/* Protected Admin Dashboard Routes */}
        <Route element={<ProtectedRoute />}>
          <Route
            element={
              <Suspense fallback={<AdminSuspenseFallback />}>
                <AdminLayout />
              </Suspense>
            }
          >
            <Route path="/admin" element={<AdminDashboardPage />} />
            <Route path="/admin/products" element={<AdminProductsPage />} />
            <Route path="/admin/products/new" element={<AdminProductFormPage />} />
            <Route path="/admin/products/:id/edit" element={<AdminProductFormPage />} />
            <Route path="/admin/categories" element={<AdminCategoriesPage />} />
            <Route path="/admin/collections" element={<AdminCollectionsPage />} />
            <Route path="/admin/inventory" element={<AdminInventoryPage />} />
            <Route path="/admin/orders" element={<AdminOrdersPage />} />
            <Route path="/admin/orders/:id" element={<AdminOrderDetailPage />} />
            <Route path="/admin/wholesale" element={<AdminWholesalePage />} />
            <Route path="/admin/enquiries" element={<AdminEnquiriesPage />} />
            <Route path="/admin/discounts" element={<AdminDiscountsPage />} />
            <Route path="/admin/media" element={<AdminMediaPage />} />
            <Route path="/admin/analytics" element={<AdminAnalyticsPage />} />
            <Route path="/admin/appearance" element={<AdminAppearancePage />} />
            <Route path="/admin/settings" element={<AdminSettingsPage />} />
            <Route path="/admin/profile" element={<AdminProfilePage />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
