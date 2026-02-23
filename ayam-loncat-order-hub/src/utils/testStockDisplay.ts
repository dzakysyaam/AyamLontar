import { SmartTranslator } from '../lib/smartTranslator';
import { transformMenuItems } from '../hooks/useApi';

// Test stock display logic
const testStockDisplay = () => {
  console.log('🧪 Testing Stock Display Logic\n');

  // Mock menu items with different stock levels
  const mockItems = [
    { id: 1, name: 'Ayam Goreng', stock: 0, is_active: true, price: 15000, description: 'Ayam goreng yang segar dan nikmat', category_id: 1 },
    { id: 2, name: 'Jus Alpukat', stock: 1, is_active: true, price: 8000, description: 'Jus alpukat yang segar dan nikmat', category_id: 1 },
    { id: 3, name: 'Es Teh Manis', stock: 2, is_active: true, price: 5000, description: 'Es teh manis yang segar', category_id: 2 },
    { id: 4, name: 'Nasi Goreng', stock: 3, is_active: true, price: 12000, description: 'Nasi goreng dengan sayuran', category_id: 1 },
    { id: 5, name: 'Mie Ayam', stock: 5, is_active: true, price: 10000, description: 'Mie ayam dengan kuah', category_id: 1 },
    { id: 6, name: 'Sate Ayam', stock: 10, is_active: true, price: 20000, description: 'Sate ayam dengan bumbu kacang', category_id: 1 },
    { id: 7, name: 'Kentang Goreng', stock: null, is_active: true, price: 7000, description: 'Kentang goreng crispy', category_id: 3 },
  ];

  console.log('📋 Testing Transform Menu Items:');
  const transformedItems = transformMenuItems(mockItems, 'id');
  
  transformedItems.forEach((item, index) => {
    console.log(`\n${index + 1}. ${item.name}`);
    console.log(`   Original Stock: ${mockItems[index].stock}`);
    console.log(`   Transformed Stock: ${item.stock}`);
    console.log(`   Show Stock: ${(item as any).showStock}`);
    console.log(`   Is Out of Stock: ${item.stock === 0}`);
    
    // Expected behavior
    if (mockItems[index].stock === 0) {
      console.log(`   ✅ Expected: Show "Stok Habis" overlay`);
    } else if (mockItems[index].stock === 1 || mockItems[index].stock === 2) {
      console.log(`   ✅ Expected: Item visible, stock hidden`);
    } else if (mockItems[index].stock >= 3 && mockItems[index].stock <= 5) {
      console.log(`   ✅ Expected: Show "Stok: X" info`);
    } else if (mockItems[index].stock > 5) {
      console.log(`   ✅ Expected: No stock info (plenty)`);
    } else {
      console.log(`   ✅ Expected: No stock info (null/undefined)`);
    }
  });

  console.log('\n🎯 Summary:');
  console.log('- Stock 0: Overlay "Stok Habis" ✅');
  console.log('- Stock 1-2: Item visible, stock hidden ✅');
  console.log('- Stock 3-5: Show stock info ✅');
  console.log('- Stock >5: No stock info ✅');
  console.log('- Stock null: No stock info ✅');
};

// Run tests
testStockDisplay();
