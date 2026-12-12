import type {
  FitnessGoal,
  PanamaShippingOption,
  Product,
  ProductCategory,
} from './types';

export const BRAND_META = {
  name: 'FUEL CLUB',
  tagline: 'Daily fuel for your grind.',
  spanishTagline: 'Combustible diario para tu ritmo.',
  market: 'Panamá',
  currency: 'USD' as const,
  whatsappNumber: '50760000000',
  yappyHandle: '@fuelclubpa',
  instagramHandle: '@fuelclub.pa',
};

export const CATEGORY_LABELS: Record<ProductCategory | 'all', string> = {
  all: 'Todo',
  suplementos: 'Suplementos',
  accesorios: 'Accesorios & Gear',
  combos: 'Combos',
};

export const GOAL_LABELS: Record<
  FitnessGoal,
  { label: string; short: string; description: string }
> = {
  masa: {
    label: 'Ganar Masa',
    short: 'Masa',
    description: 'Proteínas y creatina para construir músculo real.',
  },
  definicion: {
    label: 'Definición',
    short: 'Definición',
    description: 'Aislados limpios y soporte para mantener músculo.',
  },
  energia: {
    label: 'Energía & Focus',
    short: 'Energía',
    description: 'Pre-entrenos y electrolitos para sesiones intensas.',
  },
  recuperacion: {
    label: 'Recuperación',
    short: 'Recuperación',
    description: 'Hidratación, omega-3 y soporte articular diario.',
  },
  principiante: {
    label: 'Principiante',
    short: 'Principiante',
    description: 'Lo esencial sin complicaciones para arrancar bien.',
  },
};

export const PANAMA_SHIPPING_OPTIONS: PanamaShippingOption[] = [
  {
    id: 'panama-city',
    label: 'Ciudad de Panamá (Delivery Express)',
    eta: 'Mismo día o 24h',
    priceUsd: 4.0,
    freeOverUsd: 65,
  },
  {
    id: 'interior-uno-express',
    label: 'Interior de Panamá (Uno Express / Fletes Chavale)',
    eta: '24 a 48 horas hábiles',
    priceUsd: 6.5,
    freeOverUsd: 95,
  },
  {
    id: 'pickup',
    label: 'Retiro en Punto FUEL CLUB (San Francisco, PTY)',
    eta: 'Listo en 2 horas',
    priceUsd: 0,
  },
];

export const MOCK_PRODUCTS: Product[] = [
  {
    id: 'fc-001',
    slug: 'creatina-micronizada-300g',
    sku: 'FC-SUP-001',
    name: 'Micronized Creatine 100%',
    brand: 'Optimum Nutrition',
    category: 'suplementos',
    goals: ['masa', 'energia', 'principiante'],
    priceUsd: 32.0,
    compareAtPriceUsd: 38.0,
    badge: 'BEST SELLER',
    shortDescription:
      'Creatina monohidratada micronizada pura (5g por servicio) para fuerza y volumen.',
    description:
      'El suplemento con más respaldo científico del mundo. Ayuda a mejorar fuerza explosiva, rendimiento en series pesadas y recuperación muscular diaria. Sin sabor para mezclar con agua, jugo o tu proteína.',
    howToUse:
      'Mezcla 1 scoop (5g) en 250 ml de agua o batido todos los días, a cualquier hora. La constancia diaria es la clave.',
    servingsLabel: '60 SERVINGS · 300G · 5G PURE',
    stock: 28,
    featured: true,
    visualStyle: 'creatine-jar',
    accentColor: '#C8FF00',
    imageUrl: '/images/products/creatina-micronizada-300g.jpg',
    variants: [
      { id: 'unflavored-300', label: 'Sin Sabor · 300g', inStock: true },
      { id: 'unflavored-600', label: 'Sin Sabor · 600g', inStock: true },
    ],
    specs: [
      { label: 'Creatina por dosis', value: '5 g' },
      { label: 'Servicios', value: '60' },
      { label: 'Azúcar', value: '0 g' },
      { label: 'Origen', value: '100% Original Importado' },
    ],
  },
  {
    id: 'fc-002',
    slug: 'gold-standard-whey-2lb',
    sku: 'FC-SUP-002',
    name: 'Gold Standard 100% Whey',
    brand: 'Optimum Nutrition',
    category: 'suplementos',
    goals: ['masa', 'definicion', 'principiante'],
    priceUsd: 49.5,
    badge: 'TOP RATED',
    shortDescription:
      '24g de proteína de suero de rápida absorción con 5.5g de BCAAs naturales.',
    description:
      'El estándar global en proteína whey. Combina aislado y concentrado de suero para ayudarte a cubrir tu meta diaria de proteína con una textura ligera y excelente disolución.',
    howToUse:
      'Mezcla 1 scoop en 200-250 ml de agua fría o leche después de entrenar o como snack proteico.',
    servingsLabel: '29 SERVINGS · 2 LB · 24G PROTEIN',
    stock: 19,
    featured: true,
    visualStyle: 'protein-tub',
    accentColor: '#FF4D00',
    imageUrl: '/images/products/gold-standard-whey-2lb.jpg',
    variants: [
      { id: 'double-choc', label: 'Double Rich Chocolate', inStock: true },
      { id: 'vanilla-ice', label: 'Vanilla Ice Cream', inStock: true },
      { id: 'cookies-cream', label: 'Cookies & Cream', inStock: true },
    ],
    specs: [
      { label: 'Proteína', value: '24 g' },
      { label: 'Calorías', value: '120 kcal' },
      { label: 'BCAAs', value: '5.5 g' },
      { label: 'Presentación', value: '2 lb (907 g)' },
    ],
  },
  {
    id: 'fc-003',
    slug: 'iso100-hydrolyzed-whey',
    sku: 'FC-SUP-003',
    name: 'ISO100 Hydrolyzed Isolate',
    brand: 'Dymatize',
    category: 'suplementos',
    goals: ['definicion', 'recuperacion'],
    priceUsd: 59.0,
    badge: 'ULTRA CLEAN',
    shortDescription:
      'Proteína aislada hidrolizada con 25g de proteína y menos de 1g de azúcar.',
    description:
      'Ideal para etapas de definición o estómagos sensibles a la lactosa. Digestión ultra rápida, sabores increíbles y perfil macro ultra limpio.',
    howToUse:
      'Toma 1 scoop en 200 ml de agua fría inmediatamente después de tu sesión de entrenamiento.',
    servingsLabel: '20 SERVINGS · 1.6 LB · 25G ISOLATE',
    stock: 12,
    featured: true,
    visualStyle: 'protein-tub',
    accentColor: '#38BDF8',
    imageUrl: '/images/products/iso100-hydrolyzed-whey.jpg',
    variants: [
      { id: 'fruity-pebbles', label: 'Fruity Pebbles', inStock: true },
      { id: 'gourmet-choc', label: 'Gourmet Chocolate', inStock: true },
      { id: 'vanilla', label: 'Gourmet Vanilla', inStock: false },
    ],
    specs: [
      { label: 'Proteína', value: '25 g' },
      { label: 'Azúcar', value: '< 1 g' },
      { label: 'Carbohidratos', value: '1 g' },
      { label: 'Libre de gluten', value: 'Sí' },
    ],
  },
  {
    id: 'fc-004',
    slug: 'legend-pre-workout',
    sku: 'FC-SUP-004',
    name: 'Legend Pre-Workout V4',
    brand: 'GHOST',
    category: 'suplementos',
    goals: ['energia'],
    priceUsd: 46.0,
    badge: 'HIGH ENERGY',
    shortDescription:
      'Energía limpia, pump muscular y enfoque mental sin el bajón brusco.',
    description:
      'Fórmula transparente con L-Citrulina, Beta-Alanina y cafeína natural para entrenar con intensidad total desde la primera serie.',
    howToUse:
      'Mezcla 1 scoop en 250-300 ml de agua fría 20 a 30 minutos antes de entrenar. Si eres principiante, empieza con medio scoop.',
    servingsLabel: '30 SERVINGS · L-CITRULLINE · FOCUS',
    stock: 15,
    featured: true,
    visualStyle: 'preworkout-tub',
    accentColor: '#C8FF00',
    imageUrl: '/images/products/legend-pre-workout.jpg',
    variants: [
      { id: 'blue-rasp', label: 'Blue Raspberry', inStock: true },
      { id: 'sour-watermelon', label: 'Sour Watermelon', inStock: true },
    ],
    specs: [
      { label: 'L-Citrulina', value: '4,000 mg' },
      { label: 'Beta-Alanina', value: '3,200 mg' },
      { label: 'Cafeína natural', value: '250 mg' },
      { label: 'Servicios', value: '30' },
    ],
  },
  {
    id: 'fc-005',
    slug: 'hydra-electrolytes-pty',
    sku: 'FC-SUP-005',
    name: 'Hydra Electrolytes + Magnesium',
    brand: 'LMNT / Curated',
    category: 'suplementos',
    goals: ['energia', 'recuperacion', 'definicion'],
    priceUsd: 29.0,
    badge: 'CLIMA PTY',
    shortDescription:
      'Sodio, potasio y magnesio sin azúcar para rendir fuerte en el calor de Panamá.',
    description:
      'Pensado para entrenamientos intensos, running en la Cinta Costera o sesiones largas de gym en clima húmedo. Previene calambres y fatiga por deshidratación.',
    howToUse:
      'Disuelve 1 scoop en 500 ml de agua bien fría antes o durante tu entrenamiento.',
    servingsLabel: '30 SERVINGS · ZERO SUGAR · ELECTROLYTES',
    stock: 34,
    featured: false,
    visualStyle: 'electrolytes-tub',
    accentColor: '#22D3EE',
    imageUrl: '/images/products/hydra-electrolytes-pty.jpg',
    variants: [
      { id: 'citrus-salt', label: 'Citrus Lime', inStock: true },
      { id: 'watermelon', label: 'Watermelon Salt', inStock: true },
    ],
    specs: [
      { label: 'Sodio', value: '1,000 mg' },
      { label: 'Potasio', value: '200 mg' },
      { label: 'Magnesio', value: '60 mg' },
      { label: 'Azúcar', value: '0 g' },
    ],
  },
  {
    id: 'fc-006',
    slug: 'omega3-triple-strength',
    sku: 'FC-SUP-006',
    name: 'Omega-3 Triple Strength',
    brand: 'NOW Sports',
    category: 'suplementos',
    goals: ['recuperacion', 'principiante'],
    priceUsd: 24.5,
    shortDescription:
      'EPA y DHA concentrados para salud cardiovascular, articular y recuperación.',
    description:
      'Cápsulas blandas con recubrimiento entérico (sin sabor a pescado) para apoyar tus articulaciones y bienestar general diario.',
    howToUse:
      'Toma 1 cápsula blanda 1 a 2 veces al día junto con tus comidas principales.',
    servingsLabel: '90 SOFTGELS · 500 EPA / 250 DHA',
    stock: 22,
    featured: false,
    visualStyle: 'capsules-bottle',
    accentColor: '#FACC15',
    imageUrl: '/images/products/omega3-triple-strength.jpg',
    variants: [{ id: '90-caps', label: 'Frasco 90 Softgels', inStock: true }],
    specs: [
      { label: 'EPA', value: '500 mg' },
      { label: 'DHA', value: '250 mg' },
      { label: 'Cápsulas', value: '90' },
      { label: 'Recubrimiento', value: 'Sin retrogusto' },
    ],
  },
  {
    id: 'fc-007',
    slug: 'fuel-club-matte-shaker',
    sku: 'FC-GER-001',
    name: 'Stealth Matte Shaker 700ml',
    brand: 'FUEL CLUB Gear',
    category: 'accesorios',
    goals: ['principiante', 'masa', 'energia'],
    priceUsd: 16.0,
    badge: 'DROP 01',
    shortDescription:
      'Shaker negro mate libre de BPA con rejilla silenciosa anti-grumos y cierre hermético.',
    description:
      'Nuestro primer drop de accesorios urbanos. Acabado soft-touch negro carbón con marcas de medida en ml/oz y tapa a prueba de fugas en tu mochila.',
    howToUse:
      'Agrega líquido primero, luego tu scoop de proteína o pre-entreno y agita 10 segundos.',
    servingsLabel: '700 ML · BPA FREE · MATTE BLACK',
    stock: 45,
    featured: true,
    visualStyle: 'shaker',
    accentColor: '#C8FF00',
    imageUrl: '/images/products/fuel-club-matte-shaker.jpg',
    variants: [
      { id: 'carbon-volt', label: 'Carbon / Volt Logo', inStock: true },
      { id: 'all-black', label: 'Triple Black', inStock: true },
    ],
    specs: [
      { label: 'Capacidad', value: '700 ml (24 oz)' },
      { label: 'Material', value: 'Tritan BPA Free' },
      { label: 'Filtro', value: 'Rejilla silenciosa' },
      { label: 'Apto lavavajillas', value: 'Sí' },
    ],
  },
  {
    id: 'fc-008',
    slug: 'pro-cotton-lifting-straps',
    sku: 'FC-GER-002',
    name: 'Heavy Duty Lifting Straps',
    brand: 'FUEL CLUB Gear',
    category: 'accesorios',
    goals: ['masa'],
    priceUsd: 18.5,
    badge: 'ESSENTIAL',
    shortDescription:
      'Straps acolchados de algodón reforzado para dominar peso muerto y remos pesados.',
    description:
      'Evita que el agarre limite tu espalda. Costura industrial reforzada con neopreno suave en la muñeca y grip antideslizante.',
    howToUse:
      'Ajusta el lazo en la muñeca y rodea la barra 2 veces hacia tu pulgar antes de iniciar el tirón.',
    servingsLabel: '1 PAIR · NEOPRENE PAD · ANTI-SLIP',
    stock: 30,
    featured: false,
    visualStyle: 'straps',
    accentColor: '#FF4D00',
    imageUrl: '/images/products/pro-cotton-lifting-straps.jpg',
    variants: [
      { id: 'black-volt', label: 'Negro / Acento Volt', inStock: true },
      { id: 'charcoal', label: 'Gris Asfalto', inStock: true },
    ],
    specs: [
      { label: 'Material', value: 'Algodón pesado + Neopreno' },
      { label: 'Largo', value: '60 cm' },
      { label: 'Incluye', value: 'Par (izq + der)' },
      { label: 'Uso ideal', value: 'Peso muerto, jalones, remos' },
    ],
  },
  {
    id: 'fc-009',
    slug: 'fabric-resistance-bands-set',
    sku: 'FC-GER-003',
    name: 'Urban Fabric Resistance Bands (x3)',
    brand: 'FUEL CLUB Gear',
    category: 'accesorios',
    goals: ['definicion', 'recuperacion', 'principiante'],
    priceUsd: 22.0,
    shortDescription:
      'Set de 3 bandas de tela antideslizantes (Light, Medium, Heavy) con bolsa de malla.',
    description:
      'No se enrollan ni pellizcan. Ideales para activación de glúteos, calentamiento de hombros, movilidad y entrenamientos en casa o parque.',
    howToUse:
      'Elige el nivel de resistencia según el ejercicio y guárdalas en su bolsa portátil al terminar.',
    servingsLabel: 'SET X3 · NO-SLIP FABRIC · PORTABLE',
    stock: 25,
    featured: false,
    visualStyle: 'bands',
    accentColor: '#A855F7',
    imageUrl: '/images/products/fabric-resistance-bands-set.jpg',
    variants: [{ id: 'monochrome-set', label: 'Monochrome Pack (x3)', inStock: true }],
    specs: [
      { label: 'Niveles', value: 'Light · Medium · Heavy' },
      { label: 'Material', value: 'Tela tejida con grip interno' },
      { label: 'Incluye', value: 'Bolsa de transporte' },
      { label: 'Lavable', value: 'A mano con agua fría' },
    ],
  },
  {
    id: 'fc-010',
    slug: 'street-gym-duffel-35l',
    sku: 'FC-GER-004',
    name: 'Street Gym Duffel 35L',
    brand: 'FUEL CLUB Gear',
    category: 'accesorios',
    goals: ['principiante', 'masa', 'definicion'],
    priceUsd: 54.0,
    badge: 'LIMITED',
    shortDescription:
      'Bolso deportivo urbano repelente al agua con compartimento ventilado para zapatillas.',
    description:
      'Diseñado para ir de la oficina o universidad directo al gimnasio. Tela ripstop resistente, bolsillo lateral para shaker y espacio separado para ropa húmeda.',
    howToUse:
      'Usa el compartimento lateral ventilado para zapatillas y el bolsillo interno acolchado para tus accesorios.',
    servingsLabel: '35L CAPACITY · WATER REPELLENT · SHOE POCKET',
    stock: 9,
    featured: false,
    visualStyle: 'duffel',
    accentColor: '#C8FF00',
    imageUrl: '/images/products/street-gym-duffel-35l.jpg',
    variants: [{ id: 'matte-carbon', label: 'Matte Carbon 35L', inStock: true }],
    specs: [
      { label: 'Capacidad', value: '35 Litros' },
      { label: 'Compartimentos', value: 'Principal + Zapatillas + Shaker' },
      { label: 'Tela', value: 'Ripstop repelente al agua' },
      { label: 'Correa', value: 'Acolchada desmontable' },
    ],
  },
  {
    id: 'fc-011',
    slug: 'starter-fuel-pack',
    sku: 'FC-CMB-001',
    name: 'Starter Fuel Pack',
    brand: 'FUEL CLUB Bundle',
    category: 'combos',
    goals: ['principiante', 'masa'],
    priceUsd: 42.0,
    compareAtPriceUsd: 48.0,
    badge: 'AHORRA $6',
    shortDescription:
      'Creatina Micronizada 300g + Stealth Matte Shaker 700ml + Guía rápida de inicio.',
    description:
      'La forma más inteligente de empezar a suplementarte sin gastar de más. Incluye nuestra creatina más vendida y el shaker oficial FUEL CLUB.',
    howToUse:
      'Toma 1 scoop diario de creatina en tu shaker. Incluye tarjeta impresa con tips de hidratación y horarios.',
    servingsLabel: '2 ITEMS · CREATINE + SHAKER · SAVE $6',
    stock: 16,
    featured: true,
    visualStyle: 'combo-box',
    accentColor: '#C8FF00',
    imageUrl: '/images/products/starter-fuel-pack.jpg',
    variants: [{ id: 'starter-std', label: 'Creatina 300g + Shaker Carbon', inStock: true }],
    specs: [
      { label: 'Incluye 1', value: 'Micronized Creatine 300g' },
      { label: 'Incluye 2', value: 'Stealth Matte Shaker 700ml' },
      { label: 'Ahorro', value: '$6.00 USD' },
      { label: 'Ideal para', value: 'Tu primer mes constante' },
    ],
  },
  {
    id: 'fc-012',
    slug: 'strength-grind-pack',
    sku: 'FC-CMB-002',
    name: 'Strength Grind Pack',
    brand: 'FUEL CLUB Bundle',
    category: 'combos',
    goals: ['masa', 'energia'],
    priceUsd: 89.0,
    compareAtPriceUsd: 100.0,
    badge: 'ENVÍO GRATIS PTY',
    shortDescription:
      'Gold Standard Whey 2lb + Creatina 300g + Heavy Duty Lifting Straps.',
    description:
      'El stack completo para subir tus marcas en el gimnasio y recuperar como se debe. Califica automáticamente para envío gratis en Ciudad de Panamá.',
    howToUse:
      'Proteína post-entreno, 5g de creatina todos los días y straps en tus series pesadas de espalda.',
    servingsLabel: '3 ITEMS · WHEY + CREATINE + STRAPS',
    stock: 10,
    featured: true,
    visualStyle: 'combo-box',
    accentColor: '#FF4D00',
    imageUrl: '/images/products/strength-grind-pack.jpg',
    variants: [
      { id: 'pack-choc', label: 'Whey Chocolate + Creatina + Straps', inStock: true },
      { id: 'pack-van', label: 'Whey Vainilla + Creatina + Straps', inStock: true },
    ],
    specs: [
      { label: 'Incluye 1', value: 'Gold Standard Whey 2lb' },
      { label: 'Incluye 2', value: 'Creatina Micronizada 300g' },
      { label: 'Incluye 3', value: 'Heavy Duty Lifting Straps' },
      { label: 'Envío PTY', value: 'Gratis en Ciudad de Panamá' },
    ],
  },
  {
    id: 'fc-013',
    slug: 'shred-cut-pack',
    sku: 'FC-CMB-003',
    name: 'Shred & Hydrate Pack',
    brand: 'FUEL CLUB Bundle',
    category: 'combos',
    goals: ['definicion', 'recuperacion'],
    priceUsd: 79.0,
    compareAtPriceUsd: 88.0,
    badge: 'AHORRA $9',
    shortDescription:
      'ISO100 Hydrolyzed Isolate + Hydra Electrolytes + Urban Resistance Bands.',
    description:
      'Diseñado para etapas de definición y entrenamientos en el clima húmedo de Panamá. Proteína ultra limpia con menos de 1g de azúcar e hidratación real sin calorías.',
    howToUse:
      'Electrolitos durante tu entrenamiento e ISO100 justo al terminar. Usa las bandas para activación y movilidad.',
    servingsLabel: '3 ITEMS · ISO100 + ELECTROLYTES + BANDS',
    stock: 11,
    featured: true,
    visualStyle: 'combo-box',
    accentColor: '#38BDF8',
    imageUrl: '/images/products/shred-cut-pack.jpg',
    variants: [
      { id: 'shred-choc', label: 'ISO100 Chocolate + Citrus Lime + Bands', inStock: true },
      { id: 'shred-fruity', label: 'ISO100 Fruity Pebbles + Watermelon + Bands', inStock: true },
    ],
    specs: [
      { label: 'Incluye 1', value: 'ISO100 Hydrolyzed Isolate' },
      { label: 'Incluye 2', value: 'Hydra Electrolytes PTY' },
      { label: 'Incluye 3', value: 'Urban Fabric Resistance Bands' },
      { label: 'Ahorro', value: '$9.00 USD + Envío Gratis PTY' },
    ],
  },
  {
    id: 'fc-014',
    slug: 'all-day-athlete-kit',
    sku: 'FC-CMB-004',
    name: 'All-Day Street Gym Kit',
    brand: 'FUEL CLUB Bundle',
    category: 'combos',
    goals: ['energia', 'masa', 'principiante'],
    priceUsd: 118.0,
    compareAtPriceUsd: 136.0,
    badge: 'DROP COMPLETO',
    shortDescription:
      'Street Gym Duffel 35L + Legend Pre-Workout + Stealth Matte Shaker + Creatina.',
    description:
      'El equipamiento completo para pasar directo del trabajo o la universidad al entrenamiento con todo organizado y la energía al 100%.',
    howToUse:
      'Lleva tu shaker y suplementos en el compartimento dedicado del Duffel 35L. Pre-entreno 25 min antes y creatina diaria.',
    servingsLabel: '4 ITEMS · DUFFEL 35L + PRE + CREATINE + SHAKER',
    stock: 6,
    featured: true,
    visualStyle: 'combo-box',
    accentColor: '#C8FF00',
    imageUrl: '/images/products/all-day-athlete-kit.jpg',
    variants: [
      { id: 'kit-blue', label: 'Duffel Carbon + Pre Blue Rasp + Shaker', inStock: true },
      { id: 'kit-melon', label: 'Duffel Carbon + Pre Watermelon + Shaker', inStock: true },
    ],
    specs: [
      { label: 'Incluye 1', value: 'Street Gym Duffel 35L' },
      { label: 'Incluye 2', value: 'Legend Pre-Workout V4' },
      { label: 'Incluye 3', value: 'Micronized Creatine 300g' },
      { label: 'Incluye 4', value: 'Stealth Matte Shaker 700ml' },
    ],
  },
];
