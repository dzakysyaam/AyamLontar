import { SmartTranslator } from '../lib/smartTranslator';

// Clear cache to ensure fresh translations
SmartTranslator.clearCache();

console.log('🧪 Testing Fixed Translation System\n');

// Test the specific problematic case from the image
const problematicCase = 'Iced Orange Fresh and Sweet nikmat';
const result = SmartTranslator.translateDescription(problematicCase, 'en');

console.log('🔍 Testing Specific Problematic Case:');
console.log(`Original: ${problematicCase}`);
console.log(`Result:   ${result}`);
console.log(`Expected: Iced Orange Fresh And Sweet Delicious`);
console.log(`Status:   ${result.toLowerCase() === 'iced orange fresh and sweet delicious' ? '✅ FIXED' : '❌ STILL BROKEN'}`);

// Test other similar cases
const testCases = [
  'Iced Tea Sweet fresh and delicious',
  'Juice Avocado yang segar dan nikmat',
  'Es Teh Manis yang segar',
  'Ayam goreng yang segar dan nikmat dengan bumbu spesial',
  'Fresh and Sweet nikmat',
  'Sweet and Fresh enak',
];

console.log('\n📝 Testing Other Cases:');
testCases.forEach((testCase, index) => {
  const translated = SmartTranslator.translateDescription(testCase, 'en');
  const hasIndonesian = /nikmat|enak|segar|lezat|yang|dan|dengan/.test(translated.toLowerCase());
  
  console.log(`\n${index + 1}. ${testCase}`);
  console.log(`   Result: ${translated}`);
  console.log(`   Status: ${hasIndonesian ? '❌ Still has Indonesian' : '✅ Clean translation'}`);
});

console.log('\n🎯 Translation system has been updated!');
console.log('Please refresh the browser to see the changes.');
