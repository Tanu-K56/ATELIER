export type CategoryId =
  | 'traditional'
  | 'western'
  | 'indo-western'
  | 'party'
  | 'casual'
  | 'custom';

export type GarmentType =
  | 'anarkali'
  | 'evening-gown'
  | 'cape-fusion'
  | 'saree-gown'
  | 'cocktail-midi'
  | 'kurti-set';

export type FabricId =
  | 'mulberry-silk'
  | 'silk-georgette'
  | 'silk-velvet'
  | 'chanderi-organza'
  | 'banarasi-brocade'
  | 'belgian-linen';

export type NecklineType =
  | 'sweetheart'
  | 'v-neck'
  | 'boat-neck'
  | 'mandarin'
  | 'halter'
  | 'cowl';

export type SleeveType =
  | 'sleeveless'
  | 'cap'
  | 'elbow'
  | 'full-fitted'
  | 'bell-flare'
  | 'cape-drape';

export type DressLength = 'mini' | 'midi' | 'ankle' | 'floor' | 'train';

export type EmbroideryType =
  | 'none'
  | 'zardozi-gold'
  | 'floral-resham'
  | 'geometric-sequin'
  | 'tonal-piping';

export type StandardSize = 'XS' | 'S' | 'M' | 'L' | 'XL' | 'XXL';

export interface AtelierColor {
  name: string;
  hex: string;
  family: 'dark' | 'jewel' | 'pastel' | 'neutral';
}

export interface FabricOption {
  id: FabricId;
  name: string;
  origin: string;
  drapeNote: string;
  careNote: string;
  priceAdder: number;
  pbr: {
    roughness: number;
    metalness: number;
    sheen: number;
    sheenRoughness: number;
    clearcoat: number;
    opacity: number;
  };
}

export interface ProductReview {
  id: string;
  author: string;
  location: string;
  rating: number;
  date: string;
  comment: string;
  verifiedSize: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  subtitle: string;
  category: CategoryId;
  garmentType: GarmentType;
  price: number;
  originalPrice?: number;
  discountPercent?: number;
  image?: string;
  illustrationVariant: GarmentType;
  defaultColor: string;
  colors: AtelierColor[];
  sizes: StandardSize[];
  fabricId: FabricId;
  rating: number;
  reviewCount: number;
  stock: number;
  isTrending?: boolean;
  isNewArrival?: boolean;
  isBestseller?: boolean;
  description: string;
  craftDetails: string[];
  reviews: ProductReview[];
}

export interface CollectionInfo {
  id: CategoryId;
  name: string;
  tagline: string;
  description: string;
  image: string;
  pieceCount: number;
  featuredGarment: GarmentType;
}

export interface Measurements {
  unit: 'in' | 'cm';
  bust: string;
  waist: string;
  hip: string;
  shoulder: string;
  sleeveLength: string;
  dressLength: string;
}

export interface DesignSpec {
  id?: string;
  title: string;
  prompt: string;
  referenceImageDataUrl?: string;
  referenceFileName?: string;
  garmentType: GarmentType;
  fabricId: FabricId;
  primaryColor: AtelierColor;
  secondaryColor?: AtelierColor;
  neckline: NecklineType;
  sleeve: SleeveType;
  length: DressLength;
  embroidery: EmbroideryType;
  sizeMode: 'standard' | 'custom';
  standardSize: StandardSize;
  measurements: Measurements;
  liningPreference: 'breathable-silk' | 'cotton-mulmul' | 'structured-satin';
  closureType: 'concealed-zip' | 'silk-buttons' | 'corset-tie';
  monogram: string;
  hemAdjustmentInches: number;
}

export interface GeneratedDesignResult {
  id: string;
  createdAt: string;
  suggestedTitle?: string;
  spec: DesignSpec;
  estimatedPrice: number;
  estimatedWeeks: number;
  fabricMeters: number;
  atelierNotes: string;
  stylingNotes?: string;
  craftSteps?: string[];
  recommendedSpec?: Partial<Pick<DesignSpec, 'garmentType' | 'fabricId' | 'neckline' | 'sleeve' | 'length' | 'embroidery'>>;
  tailoringBreakdown: { label: string; amount: number }[];
  modelUsed?: string;
  isPrototypeSimulation: boolean;
}

export interface SavedDesign {
  id: string;
  ownerId?: string;
  name: string;
  createdAt: string;
  spec: DesignSpec;
  estimatedPrice: number;
}

export interface CartItem {
  id: string;
  kind: 'catalog' | 'custom';
  productId?: string;
  name: string;
  subtitle: string;
  image?: string;
  garmentType: GarmentType;
  color: AtelierColor;
  sizeLabel: string;
  fabricName: string;
  unitPrice: number;
  quantity: number;
  customSpec?: DesignSpec;
}

export type OrderStage =
  | 'confirmed'
  | 'pattern-cut'
  | 'hand-craft'
  | 'atelier-qa'
  | 'dispatched';

export interface Order {
  id: string;
  userId?: string;
  createdAt: string;
  customerName: string;
  customerEmail: string;
  shippingAddress: string;
  paymentMethod: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  stage: OrderStage;
  estimatedDelivery: string;
  isSampleData: boolean;
}

export interface CustomerAccount {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  joinedAt: string;
  tier: 'Atelier Member' | 'Private Client';
  measurements: Measurements;
  addresses: string[];
  ordersCount: number;
  totalSpend: number;
}
