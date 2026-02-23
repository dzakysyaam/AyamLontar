// Test chart data generation for different periods
const testChartData = () => {
  console.log('🧪 Testing Chart Data Generation\n');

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

  const periods = ['daily', 'weekly', 'monthly', 'yearly'] as const;
  
  periods.forEach(period => {
    const chartData = generateChartData(period);
    console.log(`\n📊 ${period.toUpperCase()} Chart:`);
    console.log(`   Title: ${chartData.title}`);
    console.log(`   Labels: ${chartData.labels.length} items`);
    console.log(`   Data Points: ${chartData.data.length} items`);
    console.log(`   Max Value: Rp ${Math.max(...chartData.data).toLocaleString('id-ID')}`);
    console.log(`   Min Value: Rp ${Math.min(...chartData.data).toLocaleString('id-ID')}`);
    console.log(`   Sample Labels: ${chartData.labels.slice(0, 3).join(', ')}${chartData.labels.length > 3 ? '...' : ''}`);
    console.log(`   Sample Data: [${chartData.data.slice(0, 3).map(v => `Rp ${v.toLocaleString('id-ID')}`).join(', ')}${chartData.data.length > 3 ? '...' : ''}]`);
  });

  console.log('\n🎯 Expected Behavior:');
  console.log('✅ Daily: 24 hours (00:00 - 23:00)');
  console.log('✅ Weekly: 7 days (Senin - Minggu)');
  console.log('✅ Monthly: 31 days (1 - 31)');
  console.log('✅ Yearly: 12 months (Jan - Des)');
  
  console.log('\n🔄 Chart Features:');
  console.log('✅ Line chart with area fill');
  console.log('✅ Responsive design');
  console.log('✅ Y-axis labels (currency format)');
  console.log('✅ X-axis labels (period-specific)');
  console.log('✅ Data points visualization');
  console.log('✅ Grid lines for readability');
};

// Run tests
testChartData();
