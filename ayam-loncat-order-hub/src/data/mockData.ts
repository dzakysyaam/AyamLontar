// Mock data for menu items
export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: 'food' | 'drinks' | 'snacks' | 'desserts';
  image: string;
  stock: number;
  isActive: boolean;
  isPopular?: boolean;
  isNew?: boolean;
  isSpicy?: boolean;
  discount?: number;
}

export const mockMenuItems: MenuItem[] = [
  {
    id: '1',
    name: 'Ayam Goreng Original',
    description: 'Ayam goreng renyah dengan bumbu rahasia khas Resto Ayam Loncat',
    price: 25000,
    category: 'food',
    image: '/placeholder.svg',
    stock: 50,
    isActive: true,
    isPopular: true,
  },
  {
    id: '2',
    name: 'Ayam Goreng Pedas',
    description: 'Ayam goreng dengan level pedas yang menggugah selera',
    price: 28000,
    category: 'food',
    image: '/placeholder.svg',
    stock: 35,
    isActive: true,
    isSpicy: true,
    isPopular: true,
  },
  {
    id: '3',
    name: 'Ayam Geprek',
    description: 'Ayam goreng digeprek dengan sambal bawang pedas mantap',
    price: 27000,
    category: 'food',
    image: '/placeholder.svg',
    stock: 40,
    isActive: true,
    isSpicy: true,
  },
  {
    id: '4',
    name: 'Ayam Kremes',
    description: 'Ayam goreng dengan taburan kremes gurih renyah',
    price: 30000,
    category: 'food',
    image: '/placeholder.svg',
    stock: 25,
    isActive: true,
    isNew: true,
  },
  {
    id: '5',
    name: 'Nasi Putih',
    description: 'Nasi putih pulen hangat',
    price: 5000,
    category: 'food',
    image: '/placeholder.svg',
    stock: 100,
    isActive: true,
  },
  {
    id: '6',
    name: 'Es Teh Manis',
    description: 'Teh manis dingin segar',
    price: 5000,
    category: 'drinks',
    image: '/placeholder.svg',
    stock: 80,
    isActive: true,
  },
  {
    id: '7',
    name: 'Es Jeruk',
    description: 'Jeruk peras segar dengan es',
    price: 8000,
    category: 'drinks',
    image: '/placeholder.svg',
    stock: 60,
    isActive: true,
  },
  {
    id: '8',
    name: 'Teh Tarik',
    description: 'Teh tarik ala mamak khas Malaysia',
    price: 12000,
    category: 'drinks',
    image: '/placeholder.svg',
    stock: 0,
    isActive: true,
  },
  {
    id: '9',
    name: 'Kentang Goreng',
    description: 'Kentang goreng crispy dengan saus sambal',
    price: 15000,
    category: 'snacks',
    image: '/placeholder.svg',
    stock: 45,
    isActive: true,
  },
  {
    id: '10',
    name: 'Tahu Crispy',
    description: 'Tahu goreng crispy dengan bumbu tabur',
    price: 12000,
    category: 'snacks',
    image: '/placeholder.svg',
    stock: 30,
    isActive: true,
    isNew: true,
  },
  {
    id: '11',
    name: 'Es Krim Vanilla',
    description: 'Es krim vanilla lembut',
    price: 10000,
    category: 'desserts',
    image: '/placeholder.svg',
    stock: 20,
    isActive: true,
  },
  {
    id: '12',
    name: 'Pudding Coklat',
    description: 'Pudding coklat dengan vla vanilla',
    price: 12000,
    category: 'desserts',
    image: '/placeholder.svg',
    stock: 15,
    isActive: true,
  },
];

export interface Category {
  id: string;
  name: string;
  nameEn: string;
  icon: string;
}

export const categories: Category[] = [
  { id: 'all', name: 'Semua', nameEn: 'All', icon: '🍽️' },
  { id: 'food', name: 'Makanan', nameEn: 'Food', icon: '🍗' },
  { id: 'drinks', name: 'Minuman', nameEn: 'Drinks', icon: '🥤' },
  { id: 'snacks', name: 'Cemilan', nameEn: 'Snacks', icon: '🍟' },
  { id: 'desserts', name: 'Dessert', nameEn: 'Desserts', icon: '🍨' },
];
