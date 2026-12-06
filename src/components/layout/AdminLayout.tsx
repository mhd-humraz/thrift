import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Boxes,
  ExternalLink,
  FolderTree,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Package,
  Paintbrush,
  Percent,
  Settings,
  ShoppingCart,
  User,
  Warehouse,
  X,
} from 'lucide-react';
import { useAuth } from '@/features/auth/AuthContext';

const ADMIN_NAV = [
  { label: 'Overview', to: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Products', to: '/admin/products', icon: Package },
  { label: 'Categories', to: '/admin/categories', icon: FolderTree },
  { label: 'Collections', to: '/admin/collections', icon: Layers },
  { label: 'Inventory', to: '/admin/inventory', icon: Warehouse },
  { label: 'Orders', to: '/admin/orders', icon: ShoppingCart },
  { label: 'Wholesale', to: '/admin/wholesale', icon: Boxes },
  { label: 'Enquiries', to: '/admin/enquiries', icon: MessageSquare },
  { label: 'Discounts', to: '/admin/discounts', icon: Percent },
  { label: 'Media', to: '/admin/media', icon: ImageIcon },
  { label: 'Analytics', to: '/admin/analytics', icon: BarChart3 },
  { label: 'Appearance', to: '/admin/appearance', icon: Paintbrush },
  { label: 'Settings', to: '/admin/settings', icon: Settings },
  { label: 'Profile', to: '/admin/profile', icon: User },
];

export function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { signOut, profile } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut();
    navigate('/admin/login');
  };

  return (
    <div className="min-h-screen bg-[#F5F3ED] text-[#101010] flex flex-col lg:flex-row">
      {/* Mobile Top Bar */}
      <div className="lg:hidden bg-[#101010] text-[#F5F3ED] px-4 h-14 flex items-center justify-between sticky top-0 z-40">
        <button
          type="button"
          onClick={() => setSidebarOpen(true)}
          aria-label="Open admin menu"
          className="p-1.5 border border-[#F5F3ED]/30"
        >
          <Menu className="w-5 h-5" />
        </button>
        <span className="font-display text-xl uppercase tracking-wide">TB ADMIN</span>
        <Link to="/" className="font-mono text-xs text-[#C4FF45] flex items-center gap-1">
          Store <ExternalLink className="w-3 h-3" />
        </Link>
      </div>

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#101010] text-[#F5F3ED] flex flex-col justify-between transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="overflow-y-auto">
          <div className="p-4 border-b border-white/15 flex items-center justify-between">
            <div>
              <span className="font-display text-2xl uppercase tracking-wide block">
                THRIFT BRANDS
              </span>
              <span className="font-mono text-[10px] text-[#C4FF45] uppercase">
                Owner Dashboard
              </span>
            </div>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1 text-white"
              aria-label="Close sidebar"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <nav className="p-3 space-y-1">
            {ADMIN_NAV.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 text-xs font-heading uppercase tracking-wider transition-colors ${
                      isActive
                        ? 'bg-[#C4FF45] text-[#101010] font-bold'
                        : 'text-[#D9D9D9] hover:bg-white/10'
                    }`
                  }
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-white/15 space-y-3">
          <div className="text-xs font-mono text-[#A3A3A3] truncate">
            {profile?.full_name || 'Admin'}
          </div>
          <div className="flex gap-2">
            <Link
              to="/"
              className="flex-1 py-2 text-center border border-white/30 font-mono text-[11px] uppercase hover:bg-white/10"
            >
              View Store
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="px-3 py-2 bg-[#DC2626] text-white font-mono text-[11px] uppercase flex items-center gap-1 hover:opacity-90"
            >
              <LogOut className="w-3.5 h-3.5" /> Exit
            </button>
          </div>
        </div>
      </aside>

      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <main className="flex-1 min-w-0 p-4 md:p-8">
        <Outlet />
      </main>
    </div>
  );
}
