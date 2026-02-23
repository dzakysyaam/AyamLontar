import { useState } from 'react';
import {
  BarChart3,
  TrendingUp,
  DollarSign,
  ShoppingCart,
  Calendar,
  Filter,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Footer } from '@/components/Footer';

// Mock data untuk grafik
const generateChartData = (period: 'daily' | 'weekly' | 'monthly' | 'yearly') => {
  switch (period) {
    case 'daily':
      return {
        labels: ['00:00', '01:00', '02:00', '03:00', '04:00', '05:00', '06:00', '07:00', '08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00', '21:00', '22:00', '23:00'],
        data: [0, 0, 0, 0, 0, 15000, 25000, 35000, 45000, 55000, 65000, 75000, 85000, 95000, 105000, 115000, 125000, 135000, 145000, 155000, 165000, 175000, 185000, 195000],
        title: 'Pendapatan per Jam',
        yAxisLabel: 'Pendapatan (Rp)',
      };
    case 'weekly':
      return {
        labels: ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'],
        data: [850000, 920000, 780000, 1050000, 1200000, 1450000, 980000],
        title: 'Pendapatan per Hari',
        yAxisLabel: 'Pendapatan (Rp)',
      };
    case 'monthly':
      return {
        labels: Array.from({ length: 31 }, (_, i) => `${i + 1}`),
        data: [450000, 520000, 380000, 650000, 720000, 890000, 950000, 780000, 820000, 680000, 750000, 920000, 1050000, 980000, 1120000, 1250000, 1180000, 1350000, 1420000, 1280000, 1150000, 980000, 890000, 920000, 1050000, 1180000, 1250000, 1320000, 1450000, 1380000, 1520000],
        title: 'Pendapatan per Tanggal',
        yAxisLabel: 'Pendapatan (Rp)',
      };
    case 'yearly':
      return {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'],
        data: [12500000, 13200000, 14800000, 15500000, 16200000, 17800000, 18500000, 19200000, 16800000, 17500000, 18200000, 19500000],
        title: 'Pendapatan per Bulan',
        yAxisLabel: 'Pendapatan (Rp)',
      };
    default:
      return {
        labels: [],
        data: [],
        title: '',
        yAxisLabel: '',
      };
  }
};

const calculateStats = (period: 'daily' | 'weekly' | 'monthly' | 'yearly') => {
  const chartData = generateChartData(period);
  const totalRevenue = chartData.data.reduce((sum, val) => sum + val, 0);
  const totalTransactions = Math.floor(totalRevenue / 30000); // Rata-rata transaksi 30K
  const avgPerTransaction = totalTransactions > 0 ? Math.floor(totalRevenue / totalTransactions) : 0;

  return {
    totalRevenue,
    totalTransactions,
    avgPerTransaction,
  };
};

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(amount);
};

const SimpleLineChart = ({ data, labels, title, yAxisLabel }: {
  data: number[];
  labels: string[];
  title: string;
  yAxisLabel: string;
}) => {
  const maxValue = Math.max(...data);
  const minValue = Math.min(...data);
  const range = maxValue - minValue || 1;

  // Calculate smooth curve points using quadratic bezier curves
  const calculateSmoothPath = (data: number[]) => {
    const points = data.map((value, index) => {
      const x = (index / (data.length - 1)) * 100;
      const y = 100 - ((value - minValue) / range) * 80; // 80% height, 20% padding
      return { x, y };
    });

    if (points.length < 2) return '';

    let path = `M ${points[0].x},${points[0].y}`;

    for (let i = 1; i < points.length; i++) {
      const prevPoint = points[i - 1];
      const currentPoint = points[i];

      // Calculate control points for smooth curve
      const cpx1 = prevPoint.x + (currentPoint.x - prevPoint.x) * 0.5;
      const cpy1 = prevPoint.y;
      const cpx2 = prevPoint.x + (currentPoint.x - prevPoint.x) * 0.5;
      const cpy2 = currentPoint.y;

      path += ` C ${cpx1},${cpy1} ${cpx2},${cpy2} ${currentPoint.x},${currentPoint.y}`;
    }

    return path;
  };

  // Calculate fill area
  const smoothPath = calculateSmoothPath(data);
  const fillArea = smoothPath ? `${smoothPath} L 100,100 L 0,100 Z` : '';

  return (
    <div className="w-full h-64 bg-background rounded-lg border border-border p-4">
      <h3 className="text-lg font-semibold mb-4">{title}</h3>
      <div className="relative w-full h-48">
        {/* Y-axis labels */}
        <div className="absolute left-0 top-0 h-full w-12 flex flex-col justify-between text-xs text-muted-foreground">
          <span>{formatCurrency(maxValue)}</span>
          <span>{formatCurrency(maxValue * 0.75)}</span>
          <span>{formatCurrency(maxValue * 0.5)}</span>
          <span>{formatCurrency(maxValue * 0.25)}</span>
          <span>{formatCurrency(minValue)}</span>
        </div>

        {/* Chart area */}
        <div className="absolute left-12 right-0 top-0 h-full">
          {/* Grid lines */}
          <div className="absolute inset-0 flex flex-col justify-between">
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className="w-full border-b border-border/30" />
            ))}
          </div>

          {/* SVG Chart */}
          <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
            {/* Fill area */}
            {fillArea && (
              <path
                d={fillArea}
                fill="rgba(59, 130, 246, 0.1)"
                className="transition-all duration-300"
              />
            )}
            {/* Smooth line */}
            {smoothPath && (
              <path
                d={smoothPath}
                fill="none"
                stroke="rgb(59, 130, 246)"
                strokeWidth="0.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="transition-all duration-300"
              />
            )}
            {/* Data points */}
            {data.map((value, index) => {
              const x = (index / (data.length - 1)) * 100;
              const y = 100 - ((value - minValue) / range) * 80;
              return (
                <circle
                  key={index}
                  cx={x}
                  cy={y}
                  r="1.2"
                  fill="rgb(59, 130, 246)"
                  className="transition-all duration-300"
                />
              );
            })}
          </svg>

          {/* X-axis labels */}
          <div className="absolute bottom-0 left-0 right-0 flex justify-between text-xs text-muted-foreground px-1">
            {labels.map((label, index) => (
              <span key={index} className="truncate max-w-[30px] text-center">
                {index % Math.ceil(labels.length / 8) === 0 ? label : ''}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default function ReportPage() {
  const [activePeriod, setActivePeriod] = useState<'daily' | 'weekly' | 'monthly' | 'yearly'>('daily');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const chartData = generateChartData(activePeriod);
  const stats = calculateStats(activePeriod);

  const menuItems = [
    { id: 'summary', label: 'Rangkuman', icon: BarChart3 },
    { id: 'transactions', label: 'Daftar Transaksi', icon: ShoppingCart },
    { id: 'methods', label: 'Metode Transaksi', icon: TrendingUp },
    { id: 'cancellations', label: 'Pembatalan', icon: Calendar },
    { id: 'menu', label: 'Menu', icon: BarChart3 },
    { id: 'branches', label: 'Cabang', icon: BarChart3 },
    { id: 'attendance', label: 'Absensi', icon: Calendar },
    { id: 'promotions', label: 'Promosi', icon: TrendingUp },
    { id: 'staff', label: 'Staff', icon: BarChart3 },
    { id: 'printers', label: 'Printer', icon: BarChart3 },
    { id: 'settings', label: 'Settings', icon: BarChart3 },
  ];

  const periods = [
    { id: 'daily', label: 'Harian' },
    { id: 'weekly', label: 'Mingguan' },
    { id: 'monthly', label: 'Bulanan' },
    { id: 'yearly', label: 'Tahunan' },
  ];

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <aside className={cn(
        "fixed inset-y-0 left-0 z-40 w-64 bg-card border-r border-border transform transition-transform duration-200 ease-in-out lg:translate-x-0 lg:static lg:inset-0",
        sidebarOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="flex h-full flex-col">
          {/* Logo */}
          <div className="flex h-16 items-center gap-3 border-b border-border px-6">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <span className="text-sm font-bold">AL</span>
            </div>
            <span className="text-lg font-semibold">AyamLoncat POS</span>
          </div>

          {/* Navigation */}
          <nav className="flex-1 space-y-1 p-4">
            {menuItems.map((item) => (
              <button
                key={item.id}
                className={cn(
                  "w-full flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  item.id === 'summary'
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                )}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </button>
            ))}
          </nav>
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
            <h1 className="text-3xl font-bold">Laporan</h1>
            <p className="text-muted-foreground mt-1">
              Analisis dan ringkasan bisnis Anda
            </p>
          </div>

          {/* Period Tabs */}
          <div className="flex gap-2 mb-8">
            {periods.map((period) => (
              <Button
                key={period.id}
                variant={activePeriod === period.id ? "default" : "outline"}
                onClick={() => setActivePeriod(period.id as any)}
                className="flex items-center gap-2"
              >
                <Calendar className="h-4 w-4" />
                {period.label}
              </Button>
            ))}
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
            <div className="bg-card rounded-2xl border border-border p-5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-muted-foreground">Total Pendapatan</span>
                <DollarSign className="h-5 w-5 text-green-500" />
              </div>
              <p className="text-2xl font-bold">{formatCurrency(stats.totalRevenue)}</p>
            </div>

            <div className="bg-card rounded-2xl border border-border p-5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-muted-foreground">Total Transaksi</span>
                <ShoppingCart className="h-5 w-5 text-blue-500" />
              </div>
              <p className="text-2xl font-bold">{stats.totalTransactions}</p>
            </div>

            <div className="bg-card rounded-2xl border border-border p-5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-muted-foreground">Rata-rata/Transaksi</span>
                <TrendingUp className="h-5 w-5 text-purple-500" />
              </div>
              <p className="text-2xl font-bold">{formatCurrency(stats.avgPerTransaction)}</p>
            </div>
          </div>

          {/* Chart */}
          <div className="bg-card rounded-2xl border border-border p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold">{chartData.title}</h2>
              <Button variant="outline" size="sm">
                <Filter className="h-4 w-4 mr-2" />
                Filter
              </Button>
            </div>

            <SimpleLineChart
              data={chartData.data}
              labels={chartData.labels}
              title=""
              yAxisLabel={chartData.yAxisLabel}
            />
          </div>
        </div>

        <Footer />
      </main>
    </div>
  );
}
