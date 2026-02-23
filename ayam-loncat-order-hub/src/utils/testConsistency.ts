import { SmartTranslator } from '../lib/smartTranslator';

// Test cases based on the problematic examples from the image
const testConsistency = () => {
  console.log('🧪 Testing Translation Consistency\n');

  // Test cases that were problematic
  const problematicCases = [
    {
      original: 'Iced Tea Sweet fresh and delicious',
      expected: 'Iced Tea Sweet Fresh And Delicious',
      description: 'Mixed English-Indonesian phrase'
    },
    {
      original: 'Iced Orange Fresh and Sweet yang nikmat',
      expected: 'Iced Orange Fresh And Sweet Delicious',
      description: 'Mixed with Indonesian phrase'
    },
    {
      original: 'Juice Avocado yang segar dan nikmat',
      expected: 'Juice Avocado Fresh And Delicious',
      description: 'Full Indonesian description'
    },
    {
      original: 'Ayam goreng yang segar dan nikmat dengan bumbu spesial',
      expected: 'Fried Chicken Fresh And Delicious With Special Seasoning',
      description: 'Complex Indonesian description'
    },
    {
      original: 'Es Teh Manis yang segar',
      expected: 'Sweet Iced Tea Fresh',
      description: 'Simple Indonesian description'
    }
  ];

  console.log('🔍 Testing Problematic Cases:');
  problematicCases.forEach((testCase, index) => {
    const result = SmartTranslator.translate(testCase.original, 'en');
    const passed = result.toLowerCase() === testCase.expected.toLowerCase();
    
    console.log(`\n${index + 1}. ${testCase.description}`);
    console.log(`   Original: ${testCase.original}`);
    console.log(`   Expected: ${testCase.expected}`);
    console.log(`   Got:      ${result}`);
    console.log(`   Status:   ${passed ? '✅ PASS' : '❌ FAIL'}`);
  });

  // Test menu items
  console.log('\n\n📝 Testing Menu Items:');
  const menuItems = [
    'Ayam Goreng',
    'Ayam Bakar Spesial',
    'Nasi Goreng',
    'Mie Ayam',
    'Es Teh Manis',
    'Jus Alpukat',
    'Kentang Goreng',
    'Tahu Crispy'
  ];

  menuItems.forEach(item => {
    const translated = SmartTranslator.translate(item, 'en');
    console.log(`  ${item} → ${translated}`);
  });

  // Test descriptions
  console.log('\n📄 Testing Descriptions:');
  const descriptions = [
    'Ayam goreng yang segar dan nikmat dengan bumbu spesial',
    'Nasi goreng dengan sayuran segar dan telur',
    'Jus alpukat yang segar dan lezat',
    'Kentang goreng crispy dengan sambal',
    'Sate ayam dengan bumbu kacang dan lalapan'
  ];

  descriptions.forEach(desc => {
    const translated = SmartTranslator.translateDescription(desc, 'en');
    console.log(`  ID: ${desc}`);
    console.log(`  EN: ${translated}\n`);
  });

  // Check for any remaining Indonesian words
  console.log('🔍 Checking for Indonesian remnants:');
  const testText = 'Ayam goreng yang segar dan nikmat dengan bumbu spesial';
  const translated = SmartTranslator.translateDescription(testText, 'en');
  
  const indonesianWords = ['yang', 'dan', 'dengan', 'yang', 'seg', 'nikmat', 'bumbu', 'spesial'];
  const remainingIndonesian = indonesianWords.filter(word => 
    translated.toLowerCase().includes(word.toLowerCase())
  );

  if (remainingIndonesian.length === 0) {
    console.log('✅ No Indonesian words found in translation');
  } else {
    console.log(`❌ Indonesian words still present: ${remainingIndonesian.join(', ')}`);
  }
};

// Run tests
testConsistency();
