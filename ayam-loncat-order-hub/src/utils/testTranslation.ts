import { SmartTranslator } from '../lib/smartTranslator';

// Test cases for smart translation
const testTranslations = () => {
  console.log('🧪 Testing Smart Translation System\n');

  // Test menu items
  const menuItems = [
    'Ayam Goreng',
    'Ayam Bakar Spesial',
    'Nasi Goreng',
    'Mie Ayam',
    'Es Teh Manis',
    'Jus Alpukat',
    'Kentang Goreng',
    'Tahu Crispy',
    'Sate Ayam',
    'Gado-Gado',
    'Rendang Sapi',
    'Soto Ayam'
  ];

  console.log('📝 Menu Item Translations:');
  menuItems.forEach(item => {
    const translated = SmartTranslator.translate(item, 'en');
    console.log(`  ${item} → ${translated}`);
  });

  // Test descriptions
  const descriptions = [
    'Ayam goreng yang segar dan nikmat dengan bumbu spesial',
    'Nasi goreng dengan sayuran segar dan telur',
    'Jus alpukat yang segar dan lezat',
    'Kentang goreng crispy dengan sambal',
    'Sate ayam dengan bumbu kacang dan lalapan',
    'Gado-gado dengan sayuran segar dan bumbu kacang'
  ];

  console.log('\n📄 Description Translations:');
  descriptions.forEach(desc => {
    const translated = SmartTranslator.translateDescription(desc, 'en');
    console.log(`  ID: ${desc}`);
    console.log(`  EN: ${translated}\n`);
  });

  // Test categories
  const categories = [
    'Makanan',
    'Minuman',
    'Cemilan',
    'Dessert',
    'Appetizer',
    'Main Course'
  ];

  console.log('🏷️  Category Translations:');
  categories.forEach(cat => {
    const translated = SmartTranslator.translate(cat, 'en');
    console.log(`  ${cat} → ${translated}`);
  });

  // Test edge cases
  console.log('\n🔍 Edge Cases:');
  const edgeCases = [
    'Indomie Goreng',
    'Supermi Rebus',
    'Nastar Lebaran',
    'Martabak Manis',
    'Klepon Ketan'
  ];

  edgeCases.forEach(item => {
    const translated = SmartTranslator.translate(item, 'en');
    console.log(`  ${item} → ${translated}`);
  });
};

// Run tests
testTranslations();

export { testTranslations };
