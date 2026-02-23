import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  UtensilsCrossed,
  ClipboardList,
  Users,
  BarChart3,
  Tag,
  Clock,
  Settings,
  LogOut,
  Menu,
  X,
  ShoppingBag,
  DollarSign,
  TrendingUp,
  AlertTriangle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Footer } from '@/components/Footer';

const menuItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'orders', label: 'Pesanan', icon: ClipboardList },
  { id: 'menu', label: 'Kelola Menu', icon: UtensilsCrossed },
  { id: 'categories', label: 'Kategori', icon: Tag },
  { id: 'promos', label: 'Promo', icon: Tag },
  { id: 'users', label: 'Pengguna', icon: Users },
  { id: 'attendance', label: 'Absensi', icon: Clock },
  { id: 'reports', label: 'Laporan', icon: BarChart3 },
  { id: 'settings', label: 'Pengaturan', icon: Settings },
];

const stats = [
  { label: 'Pesanan Hari Ini', value: '47', icon: ShoppingBag, color: 'text-primary' },
  { label: 'Pendapatan', value: 'Rp 2.350.000', icon: DollarSign, color: 'text-success' },
  { label: 'Menu Aktif', value: '24', icon: UtensilsCrossed, color: 'text-accent' },
  { label: 'Stok Menipis', value: '3', icon: AlertTriangle, color: 'text-warning' },
];

const recentOrders = [
  { id: 'AYL-001', table: '5', items: 3, total: 85000, status: 'ready', time: '2 menit lalu' },
  { id: 'AYL-002', table: '12', items: 2, total: 55000, status: 'processing', time: '5 menit lalu' },
  { id: 'AYL-003', table: 'Takeaway', items: 5, total: 135000, status: 'pending', time: '8 menit lalu' },
  { id: 'AYL-004', table: '3', items: 4, total: 112000, status: 'completed', time: '15 menit lalu' },
];

export default function POSDashboard() {
  const navigate = useNavigate();
  const [activeMenu, setActiveMenu] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem('pos_logged_in');
    navigate('/pos');
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      pending: 'bg-warning/10 text-warning',
      processing: 'bg-primary/10 text-primary',
      ready: 'bg-success/10 text-success',
      completed: 'bg-muted text-muted-foreground',
    };
    const labels: Record<string, string> = {
      pending: 'Menunggu',
      processing: 'Diproses',
      ready: 'Siap',
      completed: 'Selesai',
    };
    return (
      <span className={cn('px-2 py-1 rounded-full text-xs font-medium', styles[status])}>
        {labels[status]}
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Mobile Menu Button */}
      <Button
        variant="ghost"
        size="icon"
        className="fixed top-4 left-4 z-50 lg:hidden"
        onClick={() => setSidebarOpen(!sidebarOpen)}
      >
        {sidebarOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
      </Button>

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 w-64 bg-sidebar border-r border-sidebar-border transition-transform duration-300 lg:translate-x-0 lg:static',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="p-6 border-b border-sidebar-border">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-primary flex items-center justify-center">
                <UtensilsCrossed className="h-5 w-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="font-display font-bold text-sidebar-foreground">Ayam Loncat</h1>
                <p className="text-xs text-sidebar-foreground/60">POS System</p>
              </div>
            </div>
          </div>

          {/* Menu */}
          <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  if (item.id === 'reports') {
                    navigate('/pos/reports');
                  } else {
                    setActiveMenu(item.id);
                  }
                  setSidebarOpen(false);
                }}
                className={cn(
                  'w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all',
                  activeMenu === item.id
                    ? 'bg-sidebar-primary text-sidebar-primary-foreground'
                    : 'text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
                )}
              >
                <item.icon className="h-5 w-5" />
                {item.label}
              </button>
            ))}
          </nav>

          {/* User & Logout */}
          <div className="p-4 border-t border-sidebar-border space-y-3">
            <div className="flex items-center gap-3 px-4 py-2">
              <div className="h-10 w-10 rounded-full bg-sidebar-accent flex items-center justify-center">
                <Users className="h-5 w-5 text-sidebar-accent-foreground" />
              </div>
              <div>
                <p className="text-sm font-medium text-sidebar-foreground">Admin</p>
                <p className="text-xs text-sidebar-foreground/60">admin@ayamloncat.com</p>
              </div>
            </div>
            <Button
              variant="ghost"
              className="w-full justify-start gap-3 text-sidebar-foreground/70 hover:text-destructive"
              onClick={handleLogout}
            >
              <LogOut className="h-5 w-5" />
              Keluar
            </Button>
          </div>
        </div>
      </aside>

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-background/80 backdrop-blur-sm z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-h-screen">
        <div className="flex-1 p-6 lg:p-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold">Dashboard</h1>
            <p className="text-muted-foreground mt-1">
              Selamat datang kembali! Berikut ringkasan hari ini.
            </p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {stats.map((stat, index) => (
              <div
                key={index}
                className="bg-card rounded-2xl border border-border p-5 hover:shadow-lg transition-shadow"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm text-muted-foreground">{stat.label}</span>
                  <stat.icon className={cn('h-5 w-5', stat.color)} />
                </div>
                <p className="text-2xl font-bold">{stat.value}</p>
              </div>
            ))}
          </div>

          {/* Recent Orders */}
          <div className="bg-card rounded-2xl border border-border overflow-hidden">
            <div className="p-5 border-b border-border flex items-center justify-between">
              <h2 className="text-lg font-semibold">Pesanan Terbaru</h2>
              <Button variant="ghost" size="sm">
                Lihat Semua
              </Button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="text-left px-5 py-3 text-sm font-medium text-muted-foreground">
                      Order ID
                    </th>
                    <th className="text-left px-5 py-3 text-sm font-medium text-muted-foreground">
                      Meja
                    </th>
                    <th className="text-left px-5 py-3 text-sm font-medium text-muted-foreground">
                      Item
                    </th>
                    <th className="text-left px-5 py-3 text-sm font-medium text-muted-foreground">
                      Total
                    </th>
                    <th className="text-left px-5 py-3 text-sm font-medium text-muted-foreground">
                      Status
                    </th>
                    <th className="text-left px-5 py-3 text-sm font-medium text-muted-foreground">
                      Waktu
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => (
                    <tr key={order.id} className="border-t border-border hover:bg-muted/30 transition-colors">
                      <td className="px-5 py-4 font-medium">{order.id}</td>
                      <td className="px-5 py-4">{order.table}</td>
                      <td className="px-5 py-4">{order.items} item</td>
                      <td className="px-5 py-4 font-medium">{formatCurrency(order.total)}</td>
                      <td className="px-5 py-4">{getStatusBadge(order.status)}</td>
                      <td className="px-5 py-4 text-muted-foreground">{order.time}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <Footer />
      </main>
    </div>
  );
}
