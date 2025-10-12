import { Product } from '../types';

export const products: Product[] = [
  // Apple Mobile Phones - New
  {
    id: 'iphone-15-pro-new-001',
    name: 'iPhone 15 Pro',
    brand: 'Apple',
    category: 'mobile',
    condition: 'new',
    price: 999,
    images: [
      'https://picsum.photos/800/800?random=1',
      'https://picsum.photos/800/800?random=101',
      'https://picsum.photos/800/800?random=201'
    ],
    specifications: {
      'Storage': '128GB',
      'Color': 'Natural Titanium',
      'Display': '6.1-inch Super Retina XDR',
      'Chip': 'A17 Pro',
      'Camera': '48MP Main + 12MP Ultra Wide + 12MP Telephoto',
      'Battery': 'Up to 23 hours video playback',
      'Operating System': 'iOS 17'
    },
    description: 'The most advanced iPhone yet with titanium design and A17 Pro chip for incredible performance.',
    inStock: true
  },
  {
    id: 'iphone-15-new-002',
    name: 'iPhone 15',
    brand: 'Apple',
    category: 'mobile',
    condition: 'new',
    price: 799,
    images: [
      'https://picsum.photos/800/800?random=2',
      'https://picsum.photos/800/800?random=102'
    ],
    specifications: {
      'Storage': '128GB',
      'Color': 'Pink',
      'Display': '6.1-inch Super Retina XDR',
      'Chip': 'A16 Bionic',
      'Camera': '48MP Main + 12MP Ultra Wide',
      'Battery': 'Up to 20 hours video playback',
      'Operating System': 'iOS 17'
    },
    description: 'The essential iPhone with Dynamic Island and advanced dual-camera system.',
    inStock: true
  },
  {
    id: 'iphone-14-pro-new-003',
    name: 'iPhone 14 Pro',
    brand: 'Apple',
    category: 'mobile',
    condition: 'new',
    price: 899,
    images: [
      'https://picsum.photos/800/800?random=3',
      'https://picsum.photos/800/800?random=103',
      'https://picsum.photos/800/800?random=203'
    ],
    specifications: {
      'Storage': '256GB',
      'Color': 'Deep Purple',
      'Display': '6.1-inch Super Retina XDR with ProMotion',
      'Chip': 'A16 Bionic',
      'Camera': '48MP Main + 12MP Ultra Wide + 12MP Telephoto',
      'Battery': 'Up to 23 hours video playback',
      'Operating System': 'iOS 17'
    },
    description: 'Pro camera system with 48MP Main camera and Dynamic Island.',
    inStock: true
  },

  // Apple Mobile Phones - Used
  {
    id: 'iphone-13-used-004',
    name: 'iPhone 13',
    brand: 'Apple',
    category: 'mobile',
    condition: 'used',
    price: 549,
    originalPrice: 699,
    images: [
      'https://picsum.photos/800/800?random=4',
      'https://picsum.photos/800/800?random=104'
    ],
    specifications: {
      'Storage': '128GB',
      'Color': 'Blue',
      'Display': '6.1-inch Super Retina XDR',
      'Chip': 'A15 Bionic',
      'Camera': '12MP Dual-camera system',
      'Battery': 'Up to 19 hours video playback',
      'Operating System': 'iOS 17',
      'Condition': 'Excellent - Minor wear on corners'
    },
    description: 'Well-maintained iPhone 13 in excellent condition with original accessories.',
    inStock: true
  },
  {
    id: 'iphone-12-used-005',
    name: 'iPhone 12',
    brand: 'Apple',
    category: 'mobile',
    condition: 'used',
    price: 449,
    originalPrice: 599,
    images: ['https://picsum.photos/800/800?random=5'],
    specifications: {
      'Storage': '64GB',
      'Color': 'Black',
      'Display': '6.1-inch Super Retina XDR',
      'Chip': 'A14 Bionic',
      'Camera': '12MP Dual-camera system',
      'Battery': 'Up to 17 hours video playback',
      'Operating System': 'iOS 17',
      'Condition': 'Good - Light scratches on back'
    },
    description: 'iPhone 12 in good working condition, battery health at 85%.',
    inStock: true
  },

  // Samsung Mobile Phones - New
  {
    id: 'galaxy-s24-ultra-new-006',
    name: 'Galaxy S24 Ultra',
    brand: 'Samsung',
    category: 'mobile',
    condition: 'new',
    price: 1199,
    images: [
      'https://picsum.photos/800/800?random=6',
      'https://picsum.photos/800/800?random=106',
      'https://picsum.photos/800/800?random=206'
    ],
    specifications: {
      'Storage': '256GB',
      'Color': 'Titanium Black',
      'Display': '6.8-inch Dynamic AMOLED 2X',
      'Processor': 'Snapdragon 8 Gen 3',
      'Camera': '200MP Main + 50MP Periscope + 12MP Ultra Wide + 10MP Telephoto',
      'Battery': '5000mAh with 45W fast charging',
      'Operating System': 'Android 14 with One UI 6.1',
      'S Pen': 'Included'
    },
    description: 'The ultimate Galaxy experience with S Pen, advanced AI features, and pro-grade cameras.',
    inStock: true
  },
  {
    id: 'galaxy-s23-new-007',
    name: 'Galaxy S23',
    brand: 'Samsung',
    category: 'mobile',
    condition: 'new',
    price: 799,
    images: [
      'https://picsum.photos/800/800?random=7',
      'https://picsum.photos/800/800?random=107'
    ],
    specifications: {
      'Storage': '128GB',
      'Color': 'Phantom Black',
      'Display': '6.1-inch Dynamic AMOLED 2X',
      'Processor': 'Snapdragon 8 Gen 2',
      'Camera': '50MP Main + 12MP Ultra Wide + 10MP Telephoto',
      'Battery': '3900mAh with 25W fast charging',
      'Operating System': 'Android 14 with One UI 6.1'
    },
    description: 'Compact flagship with powerful performance and advanced camera capabilities.',
    inStock: true
  },

  // Samsung Mobile Phones - Used
  {
    id: 'galaxy-s22-used-008',
    name: 'Galaxy S22',
    brand: 'Samsung',
    category: 'mobile',
    condition: 'used',
    price: 499,
    originalPrice: 699,
    images: ['https://picsum.photos/800/800?random=8'],
    specifications: {
      'Storage': '128GB',
      'Color': 'Green',
      'Display': '6.1-inch Dynamic AMOLED 2X',
      'Processor': 'Snapdragon 8 Gen 1',
      'Camera': '50MP Main + 12MP Ultra Wide + 10MP Telephoto',
      'Battery': '3700mAh with 25W fast charging',
      'Operating System': 'Android 14 with One UI 6.1',
      'Condition': 'Very Good - Screen protector applied since day one'
    },
    description: 'Galaxy S22 in very good condition with all original accessories and box.',
    inStock: true
  },

  // Google Mobile Phones - New
  {
    id: 'pixel-8-pro-new-009',
    name: 'Pixel 8 Pro',
    brand: 'Google',
    category: 'mobile',
    condition: 'new',
    price: 999,
    images: ['https://picsum.photos/800/800?random=9'],
    specifications: {
      'Storage': '128GB',
      'Color': 'Bay',
      'Display': '6.7-inch LTPO OLED',
      'Processor': 'Google Tensor G3',
      'Camera': '50MP Main + 48MP Ultra Wide + 48MP Telephoto',
      'Battery': '5050mAh with 30W fast charging',
      'Operating System': 'Android 14',
      'AI Features': 'Magic Eraser, Best Take, Audio Magic Eraser'
    },
    description: 'The most advanced Pixel with Google AI and computational photography.',
    inStock: true
  },
  {
    id: 'pixel-7a-new-010',
    name: 'Pixel 7a',
    brand: 'Google',
    category: 'mobile',
    condition: 'new',
    price: 499,
    images: ['https://picsum.photos/800/800?random=10'],
    specifications: {
      'Storage': '128GB',
      'Color': 'Coral',
      'Display': '6.1-inch OLED',
      'Processor': 'Google Tensor G2',
      'Camera': '64MP Main + 13MP Ultra Wide',
      'Battery': '4385mAh with 18W fast charging',
      'Operating System': 'Android 14'
    },
    description: 'Pixel camera magic at an accessible price with pure Android experience.',
    inStock: true
  },

  // Google Mobile Phones - Used
  {
    id: 'pixel-6-used-011',
    name: 'Pixel 6',
    brand: 'Google',
    category: 'mobile',
    condition: 'used',
    price: 349,
    originalPrice: 499,
    images: ['https://picsum.photos/800/800?random=11'],
    specifications: {
      'Storage': '128GB',
      'Color': 'Stormy Black',
      'Display': '6.4-inch OLED',
      'Processor': 'Google Tensor',
      'Camera': '50MP Main + 12MP Ultra Wide',
      'Battery': '4614mAh with 30W fast charging',
      'Operating System': 'Android 14',
      'Condition': 'Good - Minor scuffs on frame, screen perfect'
    },
    description: 'Google Pixel 6 with Tensor chip and excellent camera performance.',
    inStock: true
  },

  // Apple Desktop - New
  {
    id: 'mac-studio-m2-new-012',
    name: 'Mac Studio M2 Ultra',
    brand: 'Apple',
    category: 'desktop',
    condition: 'new',
    price: 3999,
    images: [
      'https://picsum.photos/800/800?random=12',
      'https://picsum.photos/800/800?random=112',
      'https://picsum.photos/800/800?random=212'
    ],
    specifications: {
      'Processor': 'Apple M2 Ultra (24-core CPU, 76-core GPU)',
      'Memory': '64GB unified memory',
      'Storage': '1TB SSD',
      'Ports': '6x Thunderbolt 4, 2x USB-A, HDMI, 10Gb Ethernet',
      'Dimensions': '7.7 x 3.7 inches',
      'Operating System': 'macOS Sonoma'
    },
    description: 'The most powerful Mac Studio with M2 Ultra chip for professional workflows.',
    inStock: true
  },
  {
    id: 'imac-24-m3-new-013',
    name: 'iMac 24-inch M3',
    brand: 'Apple',
    category: 'desktop',
    condition: 'new',
    price: 1299,
    images: ['https://picsum.photos/800/800?random=13'],
    specifications: {
      'Processor': 'Apple M3 (8-core CPU, 8-core GPU)',
      'Memory': '8GB unified memory',
      'Storage': '256GB SSD',
      'Display': '24-inch 4.5K Retina display',
      'Color': 'Blue',
      'Operating System': 'macOS Sonoma'
    },
    description: 'Colorful all-in-one iMac with M3 chip and stunning 4.5K display.',
    inStock: true
  },

  // Apple Desktop - Used
  {
    id: 'mac-mini-m1-used-014',
    name: 'Mac mini M1',
    brand: 'Apple',
    category: 'desktop',
    condition: 'used',
    price: 449,
    originalPrice: 599,
    images: ['https://picsum.photos/800/800?random=14'],
    specifications: {
      'Processor': 'Apple M1 (8-core CPU, 8-core GPU)',
      'Memory': '8GB unified memory',
      'Storage': '256GB SSD',
      'Ports': '2x Thunderbolt/USB 4, 2x USB-A, HDMI, Ethernet',
      'Operating System': 'macOS Sonoma',
      'Condition': 'Excellent - Adult owned, smoke-free home'
    },
    description: 'Compact Mac mini M1 in excellent condition, perfect for home office setup.',
    inStock: true
  },

  // Samsung Desktop - New
  {
    id: 'samsung-desktop-new-015',
    name: 'Galaxy Book4 Pro 360',
    brand: 'Samsung',
    category: 'desktop',
    condition: 'new',
    price: 1399,
    images: ['https://picsum.photos/800/800?random=15'],
    specifications: {
      'Processor': 'Intel Core i7-1360P',
      'Memory': '16GB LPDDR5',
      'Storage': '512GB NVMe SSD',
      'Display': '16-inch AMOLED touchscreen',
      'Graphics': 'Intel Iris Xe',
      'Operating System': 'Windows 11 Pro'
    },
    description: '2-in-1 laptop with stunning AMOLED display and premium build quality.',
    inStock: true
  },

  // LG Desktop - Used
  {
    id: 'lg-gram-used-016',
    name: 'LG Gram 17',
    brand: 'LG',
    category: 'desktop',
    condition: 'used',
    price: 899,
    originalPrice: 1299,
    images: ['https://picsum.photos/800/800?random=16'],
    specifications: {
      'Processor': 'Intel Core i7-1165G7',
      'Memory': '16GB DDR4',
      'Storage': '512GB NVMe SSD',
      'Display': '17-inch WQXGA IPS',
      'Weight': '2.98 lbs',
      'Operating System': 'Windows 11 Home',
      'Condition': 'Very Good - Light keyboard wear, excellent screen'
    },
    description: 'Ultra-lightweight 17-inch laptop in very good condition with long battery life.',
    inStock: true
  },

  // Apple Monitors - New
  {
    id: 'studio-display-new-017',
    name: 'Studio Display',
    brand: 'Apple',
    category: 'monitor',
    condition: 'new',
    price: 1599,
    images: [
      'https://picsum.photos/800/800?random=17',
      'https://picsum.photos/800/800?random=117'
    ],
    specifications: {
      'Size': '27-inch',
      'Resolution': '5K (5120 x 2880)',
      'Panel Type': 'IPS',
      'Brightness': '600 nits',
      'Color Gamut': 'P3 wide color',
      'Connectivity': 'Thunderbolt 3',
      'Camera': '12MP Ultra Wide with Center Stage',
      'Audio': 'Six-speaker sound system'
    },
    description: 'Professional 5K display with exceptional color accuracy and built-in camera.',
    inStock: true
  },
  {
    id: 'pro-display-xdr-new-018',
    name: 'Pro Display XDR',
    brand: 'Apple',
    category: 'monitor',
    condition: 'new',
    price: 4999,
    images: ['https://picsum.photos/800/800?random=18'],
    specifications: {
      'Size': '32-inch',
      'Resolution': '6K (6016 x 3384)',
      'Panel Type': 'IPS with mini-LED backlight',
      'Brightness': '1000 nits sustained, 1600 nits peak',
      'Contrast Ratio': '1,000,000:1',
      'Color Gamut': 'P3 wide color and Rec. 2020',
      'Connectivity': 'Thunderbolt 3'
    },
    description: 'Reference-quality 6K display for professional video editing and color grading.',
    inStock: true
  },

  // Apple Monitors - Used
  {
    id: 'studio-display-used-019',
    name: 'Studio Display',
    brand: 'Apple',
    category: 'monitor',
    condition: 'used',
    price: 1299,
    originalPrice: 1599,
    images: ['https://picsum.photos/800/800?random=19'],
    specifications: {
      'Size': '27-inch',
      'Resolution': '5K (5120 x 2880)',
      'Panel Type': 'IPS',
      'Brightness': '600 nits',
      'Color Gamut': 'P3 wide color',
      'Connectivity': 'Thunderbolt 3',
      'Camera': '12MP Ultra Wide with Center Stage',
      'Audio': 'Six-speaker sound system',
      'Condition': 'Excellent - No dead pixels, minimal stand wear'
    },
    description: 'Studio Display in excellent condition with original packaging and cables.',
    inStock: true
  },

  // Samsung Monitors - New
  {
    id: 'samsung-odyssey-g9-new-020',
    name: 'Odyssey Neo G9',
    brand: 'Samsung',
    category: 'monitor',
    condition: 'new',
    price: 2499,
    images: ['https://picsum.photos/800/800?random=20'],
    specifications: {
      'Size': '49-inch',
      'Resolution': 'Dual 4K (5120 x 1440)',
      'Panel Type': 'VA with Quantum Mini LED',
      'Refresh Rate': '240Hz',
      'Curve': '1000R',
      'HDR': 'HDR2000',
      'Connectivity': 'DisplayPort 1.4, HDMI 2.1, USB-C'
    },
    description: 'Ultra-wide gaming monitor with Quantum Mini LED and 240Hz refresh rate.',
    inStock: true
  },
  {
    id: 'samsung-m8-new-021',
    name: 'Smart Monitor M8',
    brand: 'Samsung',
    category: 'monitor',
    condition: 'new',
    price: 729,
    images: ['https://picsum.photos/800/800?random=21'],
    specifications: {
      'Size': '32-inch',
      'Resolution': '4K UHD (3840 x 2160)',
      'Panel Type': 'VA',
      'Smart Features': 'Tizen OS, Netflix, YouTube',
      'Connectivity': 'USB-C (65W), HDMI, Wi-Fi',
      'Camera': 'SlimFit Cam (sold separately)',
      'Color': 'Warm White'
    },
    description: 'Smart monitor with built-in streaming apps and USB-C connectivity.',
    inStock: true
  },

  // Samsung Monitors - Used
  {
    id: 'samsung-crg9-used-022',
    name: 'CRG9 Curved Gaming Monitor',
    brand: 'Samsung',
    category: 'monitor',
    condition: 'used',
    price: 899,
    originalPrice: 1299,
    images: ['https://picsum.photos/800/800?random=22'],
    specifications: {
      'Size': '49-inch',
      'Resolution': 'Dual QHD (5120 x 1440)',
      'Panel Type': 'VA QLED',
      'Refresh Rate': '120Hz',
      'Curve': '1800R',
      'HDR': 'HDR1000',
      'Connectivity': 'DisplayPort 1.4, HDMI 2.0',
      'Condition': 'Very Good - No dead pixels, minor base scratches'
    },
    description: 'Ultra-wide curved gaming monitor in very good condition, perfect for immersive gaming.',
    inStock: true
  },

  // LG Monitors - New
  {
    id: 'lg-ultrafine-5k-new-023',
    name: 'UltraFine 5K Display',
    brand: 'LG',
    category: 'monitor',
    condition: 'new',
    price: 1299,
    images: ['https://picsum.photos/800/800?random=23'],
    specifications: {
      'Size': '27-inch',
      'Resolution': '5K (5120 x 2880)',
      'Panel Type': 'IPS',
      'Brightness': '500 nits',
      'Color Gamut': 'P3 wide color',
      'Connectivity': 'Thunderbolt 3 (85W power delivery)',
      'Ports': '3x USB-C downstream'
    },
    description: 'Professional 5K display designed for Mac users with Thunderbolt 3 connectivity.',
    inStock: true
  },
  {
    id: 'lg-oled-c3-new-024',
    name: 'OLED C3 42-inch',
    brand: 'LG',
    category: 'monitor',
    condition: 'new',
    price: 1399,
    images: ['https://picsum.photos/800/800?random=24'],
    specifications: {
      'Size': '42-inch',
      'Resolution': '4K OLED (3840 x 2160)',
      'Panel Type': 'OLED evo',
      'Refresh Rate': '120Hz',
      'HDR': 'Dolby Vision, HDR10',
      'Gaming Features': 'VRR, ALLM, 4x HDMI 2.1',
      'Smart Features': 'webOS 23'
    },
    description: 'OLED display perfect for gaming and content creation with perfect blacks.',
    inStock: true
  },

  // LG Monitors - Used
  {
    id: 'lg-ultrawide-used-025',
    name: '34WN80C UltraWide',
    brand: 'LG',
    category: 'monitor',
    condition: 'used',
    price: 399,
    originalPrice: 599,
    images: ['https://picsum.photos/800/800?random=25'],
    specifications: {
      'Size': '34-inch',
      'Resolution': 'UWQHD (3440 x 1440)',
      'Panel Type': 'IPS',
      'Refresh Rate': '75Hz',
      'Connectivity': 'USB-C (60W), HDMI, DisplayPort',
      'Features': 'HDR10, sRGB 99%',
      'Condition': 'Good - Light scratches on stand, screen perfect'
    },
    description: 'UltraWide monitor in good condition, great for productivity and multitasking.',
    inStock: true
  }
];

// Export additional data for filtering and search
export const brands = ['Apple', 'Samsung', 'Google', 'LG'] as const;
export const categories = ['mobile', 'desktop', 'monitor'] as const;
export const conditions = ['new', 'used'] as const;

// Helper function to get products by category
export const getProductsByCategory = (category: Product['category']): Product[] => {
  return products.filter(product => product.category === category);
};

// Helper function to get products by brand
export const getProductsByBrand = (brand: Product['brand']): Product[] => {
  return products.filter(product => product.brand === brand);
};

// Helper function to get products by condition
export const getProductsByCondition = (condition: Product['condition']): Product[] => {
  return products.filter(product => product.condition === condition);
};

// Helper function to get price range
export const getPriceRange = (): [number, number] => {
  const prices = products.map(product => product.price);
  return [Math.min(...prices), Math.max(...prices)];
};