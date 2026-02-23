import { Language } from './i18n';

// Smart translation patterns for Indonesian to English
const translationPatterns = {
  // Food items patterns
  ayam: {
    goreng: 'Fried Chicken',
    bakar: 'Grilled Chicken',
    geprek: 'Smashed Chicken',
    kremes: 'Crispy Chicken',
    penyet: 'Smashed Chicken',
    suwir: 'Shredded Chicken',
    rica: 'Spicy Chicken',
    bumbu: 'Seasoned Chicken',
    kalasan: 'Kalasan Style Chicken',
    lengkuas: 'Galangal Chicken',
  },
  // Common food descriptors
  goreng: 'Fried',
  bakar: 'Grilled',
  rebus: 'Boiled',
  kukus: 'Steamed',
  panggang: 'Roasted',
  tumis: 'Stir-fried',
  gorengan: 'Fried',
  crispy: 'Crispy',
  pedas: 'Spicy',
  manis: 'Sweet',
  asin: 'Salty',
  gurih: 'Savory',
  asam: 'Sour',
  segar: 'Fresh',
  hangat: 'Warm',
  dingin: 'Cold',
  panas: 'Hot',
  nikmat: 'Delicious',
  lezat: 'Delicious',
  enak: 'Delicious',
  spesial: 'Special',
  favorit: 'Favorite',
  premium: 'Premium',
  // Rice dishes
  nasi: {
    putih: 'White Rice',
    goreng: 'Fried Rice',
    uduk: 'Uduk Rice',
    kuning: 'Yellow Rice',
    liwet: 'Liwet Rice',
    timbel: 'Timbel Rice',
  },
  // Noodle dishes
  mie: {
    goreng: 'Fried Noodles',
    rebus: 'Boiled Noodles',
    ayam: 'Chicken Noodles',
    soto: 'Soto Noodles',
  },
  // Drink descriptors
  es: 'Iced',
  jus: 'Juice',
  teh: 'Tea',
    kopi: 'Coffee',
  susu: 'Milk',
  jeruk: 'Orange',
  alpukat: 'Avocado',
  mangga: 'Mango',
  strawberry: 'Strawberry',
  melon: 'Melon',
  // Other food items
  telur: 'Egg',
  tahu: 'Tofu',
  tempe: 'Tempeh',
  kentang: 'Potato',
  sayur: 'Vegetables',
  ikan: 'Fish',
  sapi: 'Beef',
  udang: 'Shrimp',
  cumi: 'Squid',
  // Common phrases
  dengan: 'with',
  dan: 'and',
  atau: 'or',
  special: 'special',
  hot: 'hot',
  extra: 'extra',
  level: 'level',
  // Size descriptors
  kecil: 'Small',
  sedang: 'Medium',
  besar: 'Large',
  jumbo: 'Jumbo',
};

// Common Indonesian food terms that don't need translation
const preserveTerms = [
  'sate', 'soto', 'gado', 'rendang', 'gudeg', 'nasi', 'mie', 'bakso',
  'soto', 'rawon', 'pecel', 'rujak', 'klepon', 'dadar', 'lumpia',
  'martabak', 'nastar', 'kaastengel', 'putri salju', 'garuda',
  'indomie', 'sedap', 'supermi'
];

// Translation cache for performance
const translationCache = new Map<string, string>();

export class SmartTranslator {
  static translate(text: string, targetLang: Language = 'en'): string {
    if (targetLang === 'id' || !text) return text;

    const cacheKey = `${text.toLowerCase()}_${targetLang}`;
    if (translationCache.has(cacheKey)) {
      return translationCache.get(cacheKey)!;
    }

    let translated = text;
    
    // Try different translation strategies in order
    translated = this.translateWithPatterns(translated);
    translated = this.translatePhrases(translated);
    translated = this.translateWithWordReplacement(translated);
    translated = this.capitalizeFirstLetter(translated);

    translationCache.set(cacheKey, translated);
    return translated;
  }

  private static translateWithPatterns(text: string): string {
    const lowerText = text.toLowerCase().trim();
    let translated = text;

    // Handle ayam variations
    if (lowerText.includes('ayam')) {
      for (const [key, value] of Object.entries(translationPatterns.ayam)) {
        if (lowerText.includes(`ayam ${key}`)) {
          translated = translated.replace(new RegExp(`ayam ${key}`, 'gi'), value);
          break;
        }
      }
    }

    // Handle nasi variations
    if (lowerText.includes('nasi')) {
      for (const [key, value] of Object.entries(translationPatterns.nasi)) {
        if (lowerText.includes(`nasi ${key}`)) {
          translated = translated.replace(new RegExp(`nasi ${key}`, 'gi'), value);
          break;
        }
      }
    }

    // Handle mie variations
    if (lowerText.includes('mie')) {
      for (const [key, value] of Object.entries(translationPatterns.mie)) {
        if (lowerText.includes(`mie ${key}`)) {
          translated = translated.replace(new RegExp(`mie ${key}`, 'gi'), value);
          break;
        }
      }
    }

    return translated;
  }

  private static translateWithWordReplacement(text: string): string {
    const words = text.toLowerCase().split(' ');
    const translatedWords: string[] = [];

    for (const word of words) {
      // Check if word should be preserved
      if (preserveTerms.some(term => word.includes(term))) {
        translatedWords.push(this.capitalizeFirstLetter(word));
        continue;
      }

      // Try to find translation
      let translated = word;
      
      // Check in main patterns
      const mainPatternValue = translationPatterns[word as keyof typeof translationPatterns];
      if (typeof mainPatternValue === 'string') {
        translated = mainPatternValue;
      } else {
        // Check in nested patterns
        for (const [category, patterns] of Object.entries(translationPatterns)) {
          if (typeof patterns === 'object' && !Array.isArray(patterns)) {
            const nestedPatternValue = (patterns as Record<string, string>)[word];
            if (nestedPatternValue) {
              translated = nestedPatternValue;
              break;
            }
          }
        }
      }

      translatedWords.push(translated);
    }

    return translatedWords.join(' ');
  }

  // More thorough phrase translation
  private static translatePhrases(text: string): string {
    let translated = text.toLowerCase();

    // Common Indonesian phrases that need complete translation
    const phraseTranslations: Record<string, string> = {
      'yang segar dan nikmat': 'fresh and delicious',
      'yang segar': 'fresh',
      'dan nikmat': 'and delicious',
      'yang enak': 'delicious',
      'yang lezat': 'delicious',
      'sangat enak': 'very delicious',
      'sangat lezat': 'very delicious',
      'enak sekali': 'very delicious',
      'lezat sekali': 'very delicious',
      'yang spesial': 'special',
      'yang istimewa': 'special',
      'dengan bumbu': 'with seasoning',
      'dengan sambal': 'with sambal',
      'dengan lalapan': 'with fresh vegetables',
      'dengan sayuran': 'with vegetables',
      'dengan telur': 'with egg',
      'dengan ayam': 'with chicken',
      'dengan daging': 'with meat',
      'dengan seafood': 'with seafood',
      'tanpa sambal': 'without sambal',
      'tanpa kuah': 'without sauce',
      'dengan kuah': 'with sauce',
      'kuah kental': 'thick sauce',
      'kuah santan': 'coconut milk sauce',
      'bumbu rahasia': 'secret seasoning',
      'bumbu spesial': 'special seasoning',
      'resep tradisional': 'traditional recipe',
      'masakan rumahan': 'home-style cooking',
      'hidangan favorit': 'favorite dish',
      'menu andalan': 'signature menu',
      'level pedas': 'spicy level',
      'extra pedas': 'extra spicy',
      'sangat pedas': 'very spicy',
      'sedikit pedas': 'mildly spicy',
      'tidak pedas': 'not spicy',
      'pedasnya pas': 'just right spicy',
      'enak dan murah': 'delicious and affordable',
      'lezat dan bergizi': 'delicious and nutritious',
      'praktis dan enak': 'practical and delicious',
      'segar dan sehat': 'fresh and healthy',
      'gurih dan renyah': 'savory and crispy',
      'manis dan segar': 'sweet and fresh',
      'hangat dan nikmat': 'warm and delicious',
      'dingin dan segar': 'cold and refreshing',
      'best seller': 'best seller',
      'menu favorit': 'favorite menu',
      'hari ini': 'today',
      'spesial hari': 'special day',
      'promo spesial': 'special promo',
      'diskon spesial': 'special discount',
      'fresh and sweet': 'fresh and sweet',
      'sweet and fresh': 'sweet and fresh',
      'fresh and delicious': 'fresh and delicious',
      'delicious and fresh': 'delicious and fresh',
      'sweet and delicious': 'sweet and delicious',
      'delicious and sweet': 'delicious and sweet',
      'fresh sweet': 'fresh sweet',
      'sweet fresh': 'sweet fresh',
      'fresh delicious': 'fresh delicious',
      'delicious fresh': 'delicious fresh',
    };

    // Apply phrase translations
    for (const [indonesian, english] of Object.entries(phraseTranslations)) {
      translated = translated.replace(new RegExp(indonesian, 'gi'), english);
    }

    return translated;
  }

  private static capitalizeFirstLetter(text: string): string {
    return text.charAt(0).toUpperCase() + text.slice(1);
  }

  // Smart description translation
  static translateDescription(description: string, targetLang: Language = 'en'): string {
    if (targetLang === 'id' || !description) return description;

    const cacheKey = `desc_${description.toLowerCase()}_${targetLang}`;
    if (translationCache.has(cacheKey)) {
      return translationCache.get(cacheKey)!;
    }

    let translated = description.toLowerCase();

    // First apply phrase translations for complete phrases
    translated = this.translatePhrases(translated);

    // Then apply word replacements for remaining words
    translated = this.translateWithWordReplacement(translated);

    // Clean up any remaining Indonesian words with simple replacements
    const finalReplacements: Record<string, string> = {
      'yang': '',
      'dan': 'and',
      'dengan': 'with',
      'atau': 'or',
      'untuk': 'for',
      'dari': 'from',
      'ke': 'to',
      'di': 'in',
      'pada': 'at',
      'oleh': 'by',
      'adalah': 'is',
      'ini': 'this',
      'itu': 'that',
      'sangat': 'very',
      'lebih': 'more',
      'paling': 'most',
      'bisa': 'can',
      'akan': 'will',
      'sudah': 'already',
      'belum': 'not yet',
      'juga': 'also',
      'hanya': 'only',
      'semua': 'all',
      'beberapa': 'some',
      'setiap': 'every',
      'masing': 'each',
      'lain': 'other',
      'baru': 'new',
      'lama': 'old',
      'besar': 'large',
      'kecil': 'small',
      'bagus': 'good',
      'buruk': 'bad',
      'mudah': 'easy',
      'sulit': 'difficult',
      'cepat': 'fast',
      'lambat': 'slow',
      'tinggi': 'high',
      'rendah': 'low',
      'nikmat': 'delicious',
      'lezat': 'delicious',
      'enak': 'delicious',
      'segar': 'fresh',
      'spesial': 'special',
      'istimewa': 'special',
      'favorit': 'favorite',
      'premium': 'premium',
      'ekstra': 'extra',
      'hot': 'hot',
      'fresh': 'fresh',
      'sweet': 'sweet',
      'delicious': 'delicious',
    };

    // Apply final replacements
    for (const [indonesian, english] of Object.entries(finalReplacements)) {
      translated = translated.replace(new RegExp(`\\b${indonesian}\\b`, 'gi'), english);
    }

    // Clean up extra spaces and capitalize
    translated = translated.replace(/\s+/g, ' ').trim();
    
    // Remove duplicate consecutive words (case insensitive)
    translated = translated.replace(/\b(\w+)\s+\1\b/gi, '$1');
    
    translated = this.capitalizeFirstLetter(translated);

    translationCache.set(cacheKey, translated);
    return translated;
  }

  // Clear cache (useful for testing or when translations are updated)
  static clearCache(): void {
    translationCache.clear();
  }
}
