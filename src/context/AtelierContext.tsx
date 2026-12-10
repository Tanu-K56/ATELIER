import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User as FirebaseUser } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Timestamp,
} from 'firebase/firestore';
import {
  DEFAULT_DESIGN_SPEC,
  DEFAULT_MEASUREMENTS,
  INITIAL_CUSTOMERS,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
} from '../data/atelierData';
import { auth, BOOTSTRAPPED_ADMIN_EMAIL, db, googleProvider, handleFirestoreError, OperationType } from '../firebase';
import type {
  CartItem,
  CustomerAccount,
  DesignSpec,
  Measurements,
  Order,
  OrderStage,
  Product,
  SavedDesign,
} from '../types/atelier';

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  tier: 'Atelier Member' | 'Private Client';
  measurements: Measurements;
  addresses: string[];
  isAdmin: boolean;
  emailVerified: boolean;
  isPrototypeSession: boolean;
}

interface AtelierContextValue {
  authReady: boolean;
  firebaseUser: FirebaseUser | null;
  isAdmin: boolean;
  signInWithGoogle: () => Promise<void>;

  products: Product[];
  firestoreCatalogSynced: boolean;
  seedCatalogToFirestore: () => Promise<void>;
  addProduct: (product: Product) => Promise<void>;
  updateProductStock: (productId: string, stock: number) => Promise<void>;
  updateProductPrice: (productId: string, price: number) => Promise<void>;

  cart: CartItem[];
  addToCart: (item: Omit<CartItem, 'id'>) => void;
  updateCartQty: (id: string, qty: number) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  cartCount: number;
  cartSubtotal: number;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;

  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;

  quickViewProduct: Product | null;
  setQuickViewProduct: (product: Product | null) => void;

  designDraft: DesignSpec;
  updateDesignDraft: (patch: Partial<DesignSpec>) => void;
  resetDesignDraft: () => void;

  savedDesigns: SavedDesign[];
  saveDesign: (design: SavedDesign) => Promise<void>;
  deleteSavedDesign: (id: string) => Promise<void>;

  user: SessionUser | null;
  logoutUser: () => Promise<void>;
  updateUserProfileDetails: (patch: { name?: string; phone?: string; city?: string }) => Promise<void>;
  updateUserMeasurements: (measurements: Measurements) => Promise<void>;
  addUserAddress: (address: string) => Promise<void>;

  orders: Order[];
  placeOrder: (payload: {
    customerName: string;
    customerEmail: string;
    shippingAddress: string;
    paymentMethod: string;
    discount: number;
    shipping: number;
  }) => Promise<Order>;
  updateOrderStage: (orderId: string, stage: OrderStage) => Promise<void>;

  submitInquiry: (payload: { name: string; email: string; topic: string; message: string }) => Promise<void>;

  customers: CustomerAccount[];

  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const AtelierContext = createContext<AtelierContextValue | null>(null);

const STORAGE_KEYS = {
  cart: 'atelier_proto_cart_inr_v3',
  wishlist: 'atelier_proto_wishlist_inr_v3',
  draft: 'atelier_proto_design_draft_inr_v3',
  savedDesigns: 'atelier_proto_saved_designs_inr_v3',
  orders: 'atelier_proto_orders_inr_v3',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function formatTimestampValue(val: unknown, fallback = new Date().toISOString().slice(0, 10)): string {
  if (val && typeof val === 'object' && 'toDate' in val && typeof (val as Timestamp).toDate === 'function') {
    return (val as Timestamp).toDate().toISOString().slice(0, 10);
  }
  if (typeof val === 'string') return val;
  return fallback;
}

function stripLargeFieldsFromSpec(spec: DesignSpec): DesignSpec {
  const clean: DesignSpec = {
    title: (spec.title || 'Custom Design').slice(0, 120),
    prompt: (spec.prompt || '').slice(0, 1200),
    garmentType: spec.garmentType,
    fabricId: spec.fabricId,
    primaryColor: spec.primaryColor,
    neckline: spec.neckline,
    sleeve: spec.sleeve,
    length: spec.length,
    embroidery: spec.embroidery,
    sizeMode: spec.sizeMode,
    standardSize: spec.standardSize,
    measurements: spec.measurements,
    liningPreference: spec.liningPreference,
    closureType: spec.closureType,
    monogram: (spec.monogram || '').slice(0, 6),
    hemAdjustmentInches: spec.hemAdjustmentInches,
  };
  if (spec.secondaryColor) clean.secondaryColor = spec.secondaryColor;
  if (spec.referenceFileName) clean.referenceFileName = spec.referenceFileName.slice(0, 120);
  return clean;
}

function serializeProductForFirestore(product: Product) {
  const payload: Record<string, unknown> = {
    id: product.id,
    sku: product.sku.toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 32),
    name: product.name.slice(0, 120),
    subtitle: (product.subtitle || '').slice(0, 200),
    category: product.category,
    garmentType: product.garmentType,
    price: Math.max(199, Math.min(500000, Math.round(product.price))),
    stock: Math.max(0, Math.min(10000, Math.round(product.stock))),
    fabricId: product.fabricId.slice(0, 40),
    defaultColor: product.defaultColor.slice(0, 60),
    image: (product.image || '').slice(0, 300),
    description: (product.description || '').slice(0, 1000),
    sizes: product.sizes.slice(0, 10),
    colors: product.colors.slice(0, 20),
    craftDetails: product.craftDetails.slice(0, 10),
    rating: product.rating,
    reviewCount: product.reviewCount,
    isTrending: Boolean(product.isTrending),
    isNewArrival: Boolean(product.isNewArrival),
    isBestseller: Boolean(product.isBestseller),
    updatedAt: serverTimestamp(),
  };
  if (typeof product.originalPrice === 'number') payload.originalPrice = product.originalPrice;
  if (typeof product.discountPercent === 'number') payload.discountPercent = product.discountPercent;
  return payload;
}

export function AtelierProvider({ children }: { children: React.ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);

  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [firestoreProductIds, setFirestoreProductIds] = useState<Set<string>>(new Set());

  const [cart, setCart] = useState<CartItem[]>(() => readStorage(STORAGE_KEYS.cart, []));
  const [wishlist, setWishlist] = useState<string[]>(() =>
    readStorage(STORAGE_KEYS.wishlist, ['prod-mehr-anarkali', 'prod-celeste-charmeuse']),
  );
  const [designDraft, setDesignDraft] = useState<DesignSpec>(() =>
    readStorage(STORAGE_KEYS.draft, DEFAULT_DESIGN_SPEC),
  );
  const [savedDesigns, setSavedDesigns] = useState<SavedDesign[]>(() =>
    readStorage(STORAGE_KEYS.savedDesigns, [
      {
        id: 'SAV-101',
        name: 'Burgundy Winter Anarkali',
        createdAt: '2026-12-01T14:20:00Z',
        spec: DEFAULT_DESIGN_SPEC,
        estimatedPrice: 4896,
      },
    ]),
  );

  const [user, setUser] = useState<SessionUser | null>(null);
  const [orders, setOrders] = useState<Order[]>(() => readStorage(STORAGE_KEYS.orders, INITIAL_ORDERS));
  const [customers, setCustomers] = useState<CustomerAccount[]>(INITIAL_CUSTOMERS);

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const isAdmin = useMemo(
    () => Boolean(firebaseUser?.emailVerified && firebaseUser.email === BOOTSTRAPPED_ADMIN_EMAIL),
    [firebaseUser],
  );

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = window.setTimeout(() => setToastMessage(null), 3400);
    return () => window.clearTimeout(t);
  }, [toastMessage]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
    } catch {}
  }, [cart]);

  useEffect(() => {
    if (!firebaseUser) {
      try {
        localStorage.setItem(STORAGE_KEYS.wishlist, JSON.stringify(wishlist));
      } catch {}
    }
  }, [wishlist, firebaseUser]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.draft, JSON.stringify(designDraft));
    } catch {}
  }, [designDraft]);

  useEffect(() => {
    if (!firebaseUser) {
      try {
        localStorage.setItem(STORAGE_KEYS.savedDesigns, JSON.stringify(savedDesigns));
      } catch {}
    }
  }, [savedDesigns, firebaseUser]);

  // 1. Load public product catalog from Firestore (bounded one-time read)
  useEffect(() => {
    let active = true;
    async function loadProducts() {
      try {
        const snap = await getDocs(query(collection(db, 'products'), limit(50)));
        if (!active || snap.empty) return;
        const dbMap = new Map<string, Product>();
        const ids = new Set<string>();
        snap.forEach((docSnap) => {
          const d = docSnap.data();
          ids.add(docSnap.id);
          const fallback = INITIAL_PRODUCTS.find((p) => p.id === docSnap.id);
          dbMap.set(docSnap.id, {
            id: docSnap.id,
            sku: String(d.sku || fallback?.sku || 'ATL-00'),
            name: String(d.name || fallback?.name || 'ATELIER Garment'),
            subtitle: String(d.subtitle || fallback?.subtitle || ''),
            category: d.category || fallback?.category || 'western',
            garmentType: d.garmentType || fallback?.garmentType || 'evening-gown',
            price: typeof d.price === 'number' ? d.price : fallback?.price || 2999,
            originalPrice: typeof d.originalPrice === 'number' ? d.originalPrice : fallback?.originalPrice,
            discountPercent: typeof d.discountPercent === 'number' ? d.discountPercent : fallback?.discountPercent,
            image: typeof d.image === 'string' ? d.image : fallback?.image,
            illustrationVariant: d.garmentType || fallback?.illustrationVariant || 'evening-gown',
            defaultColor: String(d.defaultColor || fallback?.defaultColor || 'Maroon'),
            colors: Array.isArray(d.colors) ? d.colors : fallback?.colors || INITIAL_PRODUCTS[0].colors,
            sizes: Array.isArray(d.sizes) ? d.sizes : fallback?.sizes || ['XS', 'S', 'M', 'L', 'XL'],
            fabricId: d.fabricId || fallback?.fabricId || 'mulberry-silk',
            rating: typeof d.rating === 'number' ? d.rating : fallback?.rating || 4.8,
            reviewCount: typeof d.reviewCount === 'number' ? d.reviewCount : fallback?.reviewCount || 0,
            stock: typeof d.stock === 'number' ? d.stock : fallback?.stock ?? 10,
            isTrending: typeof d.isTrending === 'boolean' ? d.isTrending : fallback?.isTrending,
            isNewArrival: typeof d.isNewArrival === 'boolean' ? d.isNewArrival : fallback?.isNewArrival,
            isBestseller: typeof d.isBestseller === 'boolean' ? d.isBestseller : fallback?.isBestseller,
            description: String(d.description || fallback?.description || ''),
            craftDetails: Array.isArray(d.craftDetails) ? d.craftDetails : fallback?.craftDetails || [],
            reviews: fallback?.reviews || [],
          });
        });

        setFirestoreProductIds(ids);
        // Merge Firestore docs with unseeded baseline catalog items so UI stays complete
        const merged = INITIAL_PRODUCTS.map((item) => dbMap.get(item.id) ?? item);
        dbMap.forEach((prod, id) => {
          if (!INITIAL_PRODUCTS.some((p) => p.id === id)) {
            merged.unshift(prod);
          }
        });
        setProducts(merged);
      } catch (error) {
        console.warn('Firestore catalog fetch skipped:', error);
      }
    }
    void loadProducts();
    return () => {
      active = false;
    };
  }, []);

  // 2. Auth readiness gate & Firestore hydration for user profile, saved designs, and orders
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);

      if (!fbUser) {
        setUser(null);
        setSavedDesigns(
          readStorage(STORAGE_KEYS.savedDesigns, [
            {
              id: 'SAV-101',
              name: 'Burgundy Winter Anarkali',
              createdAt: '2026-12-01T14:20:00Z',
              spec: DEFAULT_DESIGN_SPEC,
              estimatedPrice: 4896,
            },
          ]),
        );
        setOrders(readStorage(STORAGE_KEYS.orders, INITIAL_ORDERS));
        setCustomers(INITIAL_CUSTOMERS);
        setAuthReady(true);
        return;
      }

      const userAdmin = Boolean(fbUser.emailVerified && fbUser.email === BOOTSTRAPPED_ADMIN_EMAIL);

      try {
        // Hydrate or bootstrap /users/{uid}
        const userRef = doc(db, 'users', fbUser.uid);
        let userSnap;
        try {
          userSnap = await getDoc(userRef);
        } catch (err) {
          handleFirestoreError(err, OperationType.GET, `users/${fbUser.uid}`);
        }

        if (!userSnap.exists()) {
          const guestWishlist = readStorage<string[]>(STORAGE_KEYS.wishlist, []).slice(0, 50);
          const newProfile = {
            uid: fbUser.uid,
            name: (fbUser.displayName || 'ATELIER Client').slice(0, 80),
            email: (fbUser.email || '').slice(0, 160),
            phone: '',
            city: 'Mumbai',
            tier: 'Atelier Member' as const,
            measurements: DEFAULT_MEASUREMENTS,
            addresses: [] as string[],
            wishlist: guestWishlist,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          try {
            await setDoc(userRef, newProfile);
          } catch (err) {
            handleFirestoreError(err, OperationType.CREATE, `users/${fbUser.uid}`);
          }
          setUser({
            id: fbUser.uid,
            name: newProfile.name,
            email: newProfile.email,
            phone: newProfile.phone,
            city: newProfile.city,
            tier: userAdmin ? 'Private Client' : 'Atelier Member',
            measurements: newProfile.measurements,
            addresses: newProfile.addresses,
            isAdmin: userAdmin,
            emailVerified: fbUser.emailVerified,
            isPrototypeSession: false,
          });
          setWishlist(guestWishlist);
        } else {
          const data = userSnap.data();
          setUser({
            id: fbUser.uid,
            name: String(data.name || fbUser.displayName || 'ATELIER Client'),
            email: String(data.email || fbUser.email || ''),
            phone: String(data.phone || ''),
            city: String(data.city || 'Mumbai'),
            tier: data.tier === 'Private Client' ? 'Private Client' : 'Atelier Member',
            measurements: data.measurements || DEFAULT_MEASUREMENTS,
            addresses: Array.isArray(data.addresses) ? data.addresses : [],
            isAdmin: userAdmin,
            emailVerified: fbUser.emailVerified,
            isPrototypeSession: false,
          });
          if (Array.isArray(data.wishlist)) {
            setWishlist(data.wishlist);
          }
        }

        // Hydrate /users/{uid}/savedDesigns
        const designsPath = `users/${fbUser.uid}/savedDesigns`;
        try {
          const designsSnap = await getDocs(query(collection(db, designsPath), limit(50)));
          const dbDesigns: SavedDesign[] = [];
          designsSnap.forEach((docSnap) => {
            const d = docSnap.data();
            dbDesigns.push({
              id: docSnap.id,
              ownerId: d.ownerId,
              name: String(d.name || 'Saved Design'),
              createdAt: formatTimestampValue(d.createdAt),
              spec: d.spec as DesignSpec,
              estimatedPrice: Number(d.estimatedPrice || 2999),
            });
          });
          setSavedDesigns(dbDesigns);
        } catch (err) {
          handleFirestoreError(err, OperationType.LIST, designsPath);
        }

        // Hydrate /orders scoped to user (or all for admin)
        const ordersPath = 'orders';
        try {
          const ordersQuery = userAdmin
            ? query(collection(db, ordersPath), limit(50))
            : query(collection(db, ordersPath), where('userId', '==', fbUser.uid), limit(50));
          const ordersSnap = await getDocs(ordersQuery);
          const dbOrders: Order[] = [];
          ordersSnap.forEach((docSnap) => {
            const d = docSnap.data();
            dbOrders.push({
              id: docSnap.id,
              userId: d.userId,
              createdAt: formatTimestampValue(d.createdAt),
              customerName: String(d.customerName || ''),
              customerEmail: String(d.customerEmail || ''),
              shippingAddress: String(d.shippingAddress || ''),
              paymentMethod: String(d.paymentMethod || ''),
              items: Array.isArray(d.items) ? (d.items as CartItem[]) : [],
              subtotal: Number(d.subtotal || 0),
              discount: Number(d.discount || 0),
              shipping: Number(d.shipping || 0),
              total: Number(d.total || 0),
              stage: (d.stage as OrderStage) || 'confirmed',
              estimatedDelivery: String(d.estimatedDelivery || '10–16 business days'),
              isSampleData: false,
            });
          });
          setOrders([...dbOrders, ...INITIAL_ORDERS]);
        } catch (err) {
          handleFirestoreError(err, OperationType.LIST, ordersPath);
        }

        // If admin, load real clients from /users
        if (userAdmin) {
          try {
            const usersSnap = await getDocs(query(collection(db, 'users'), limit(50)));
            const realUsers: CustomerAccount[] = [];
            usersSnap.forEach((uSnap) => {
              const d = uSnap.data();
              realUsers.push({
                id: uSnap.id,
                name: String(d.name || 'ATELIER Client'),
                email: String(d.email || ''),
                phone: String(d.phone || '—'),
                city: String(d.city || 'India'),
                joinedAt: formatTimestampValue(d.createdAt),
                tier: d.tier === 'Private Client' ? 'Private Client' : 'Atelier Member',
                measurements: d.measurements || DEFAULT_MEASUREMENTS,
                addresses: Array.isArray(d.addresses) ? d.addresses : [],
                ordersCount: 0,
                totalSpend: 0,
              });
            });
            setCustomers([...realUsers, ...INITIAL_CUSTOMERS]);
          } catch (err) {
            handleFirestoreError(err, OperationType.LIST, 'users');
          }
        }
      } finally {
        setAuthReady(true);
      }
    });

    return () => unsubscribe();
  }, []);

  const signInWithGoogle = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      showToast('Signed in with Google. Your cloud ATELIER profile is synced.');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Google sign-in was cancelled.';
      showToast(message);
      throw err;
    }
  };

  const logoutUser = async () => {
    await signOut(auth);
    showToast('Signed out of your ATELIER account.');
  };

  const addToCart = (item: Omit<CartItem, 'id'>) => {
    setCart((prev) => {
      const existing = prev.find(
        (c) =>
          c.kind === item.kind &&
          c.productId === item.productId &&
          c.color.name === item.color.name &&
          c.sizeLabel === item.sizeLabel &&
          c.name === item.name,
      );
      if (existing) {
        return prev.map((c) => (c.id === existing.id ? { ...c, quantity: c.quantity + item.quantity } : c));
      }
      return [...prev, { ...item, id: `cart-${Date.now()}-${Math.random().toString(36).slice(2, 6)}` }];
    });
    setIsCartOpen(true);
    showToast(`Added "${item.name}" to your bag.`);
  };

  const updateCartQty = (id: string, qty: number) => {
    if (qty <= 0) {
      removeFromCart(id);
      return;
    }
    setCart((prev) => prev.map((item) => (item.id === id ? { ...item, quantity: qty } : item)));
  };

  const removeFromCart = (id: string) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  const clearCart = () => setCart([]);

  const toggleWishlist = (productId: string) => {
    const exists = wishlist.includes(productId);
    const next = (exists ? wishlist.filter((id) => id !== productId) : [productId, ...wishlist]).slice(0, 50);
    setWishlist(next);
    showToast(exists ? 'Removed from wishlist.' : 'Saved to your wishlist.');

    if (firebaseUser) {
      const path = `users/${firebaseUser.uid}`;
      void updateDoc(doc(db, 'users', firebaseUser.uid), {
        wishlist: next,
        updatedAt: serverTimestamp(),
      }).catch((err) => handleFirestoreError(err, OperationType.UPDATE, path));
    }
  };

  const isWishlisted = (productId: string) => wishlist.includes(productId);

  const updateDesignDraft = (patch: Partial<DesignSpec>) => {
    setDesignDraft((prev) => ({ ...prev, ...patch }));
  };

  const resetDesignDraft = () => {
    setDesignDraft(DEFAULT_DESIGN_SPEC);
  };

  const saveDesign = async (design: SavedDesign) => {
    const cleanSpec = stripLargeFieldsFromSpec(design.spec);
    const cleanDesign: SavedDesign = {
      ...design,
      id: design.id.replace(/[^a-zA-Z0-9_-]/g, ''),
      name: design.name.slice(0, 120),
      spec: cleanSpec,
      ownerId: firebaseUser?.uid,
    };

    if (firebaseUser) {
      const docPath = `users/${firebaseUser.uid}/savedDesigns/${cleanDesign.id}`;
      try {
        await setDoc(doc(db, 'users', firebaseUser.uid, 'savedDesigns', cleanDesign.id), {
          id: cleanDesign.id,
          ownerId: firebaseUser.uid,
          name: cleanDesign.name,
          estimatedPrice: Math.round(cleanDesign.estimatedPrice),
          spec: cleanSpec,
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, docPath);
      }
    }

    setSavedDesigns((prev) => [cleanDesign, ...prev.filter((d) => d.id !== cleanDesign.id)]);
    showToast(`Saved "${cleanDesign.name}" to your ATELIER ${firebaseUser ? 'cloud account' : 'browser profile'}.`);
  };

  const deleteSavedDesign = async (id: string) => {
    if (firebaseUser) {
      const docPath = `users/${firebaseUser.uid}/savedDesigns/${id}`;
      try {
        await deleteDoc(doc(db, 'users', firebaseUser.uid, 'savedDesigns', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, docPath);
      }
    }
    setSavedDesigns((prev) => prev.filter((d) => d.id !== id));
    showToast('Removed saved design.');
  };

  const updateUserProfileDetails = async (patch: { name?: string; phone?: string; city?: string }) => {
    if (!firebaseUser || !user) return;
    const nextName = (patch.name ?? user.name).trim().slice(0, 80) || user.name;
    const nextPhone = (patch.phone ?? user.phone).trim().slice(0, 32);
    const nextCity = (patch.city ?? user.city).trim().slice(0, 80);

    const path = `users/${firebaseUser.uid}`;
    try {
      await updateDoc(doc(db, 'users', firebaseUser.uid), {
        name: nextName,
        phone: nextPhone,
        city: nextCity,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
    setUser((prev) => (prev ? { ...prev, name: nextName, phone: nextPhone, city: nextCity } : null));
    showToast('Profile details saved to cloud.');
  };

  const updateUserMeasurements = async (measurements: Measurements) => {
    const cleanMeasurements: Measurements = {
      unit: measurements.unit === 'cm' ? 'cm' : 'in',
      bust: String(measurements.bust).slice(0, 16),
      waist: String(measurements.waist).slice(0, 16),
      hip: String(measurements.hip).slice(0, 16),
      shoulder: String(measurements.shoulder).slice(0, 16),
      sleeveLength: String(measurements.sleeveLength).slice(0, 16),
      dressLength: String(measurements.dressLength).slice(0, 16),
    };

    if (firebaseUser) {
      const path = `users/${firebaseUser.uid}`;
      try {
        await updateDoc(doc(db, 'users', firebaseUser.uid), {
          measurements: cleanMeasurements,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    }

    setUser((prev) => (prev ? { ...prev, measurements: cleanMeasurements } : null));
    setDesignDraft((prev) => ({ ...prev, measurements: cleanMeasurements }));
    showToast('Tailoring measurements updated.');
  };

  const addUserAddress = async (address: string) => {
    const trimmed = address.trim().slice(0, 240);
    if (!trimmed) return;
    const nextAddresses = [trimmed, ...(user?.addresses ?? [])].slice(0, 5);
    if (firebaseUser) {
      const path = `users/${firebaseUser.uid}`;
      try {
        await updateDoc(doc(db, 'users', firebaseUser.uid), {
          addresses: nextAddresses,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    }
    setUser((prev) => (prev ? { ...prev, addresses: nextAddresses } : null));
    showToast('Shipping address saved.');
  };

  const placeOrder = async (payload: {
    customerName: string;
    customerEmail: string;
    shippingAddress: string;
    paymentMethod: string;
    discount: number;
    shipping: number;
  }): Promise<Order> => {
    const orderId = `ATL-${Math.floor(8500 + Math.random() * 1400)}`;
    const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
    const total = Math.max(0, subtotal - payload.discount + payload.shipping);

    const compactItems: CartItem[] = cart.slice(0, 20).map((item) => ({
      ...item,
      customSpec: item.customSpec ? stripLargeFieldsFromSpec(item.customSpec) : undefined,
    }));

    const firestoreItems = compactItems.map((item) => {
      const obj: Record<string, unknown> = {
        id: item.id,
        kind: item.kind,
        name: item.name.slice(0, 120),
        subtitle: item.subtitle.slice(0, 180),
        garmentType: item.garmentType,
        color: item.color,
        sizeLabel: item.sizeLabel.slice(0, 80),
        fabricName: item.fabricName.slice(0, 80),
        unitPrice: Math.round(item.unitPrice),
        quantity: item.quantity,
      };
      if (item.productId) obj.productId = item.productId;
      if (item.image) obj.image = item.image;
      return obj;
    });

    if (firebaseUser) {
      const orderPath = `orders/${orderId}`;
      try {
        await setDoc(doc(db, 'orders', orderId), {
          id: orderId,
          userId: firebaseUser.uid,
          customerName: payload.customerName.trim().slice(0, 80),
          customerEmail: payload.customerEmail.trim().slice(0, 160),
          shippingAddress: payload.shippingAddress.trim().slice(0, 240),
          paymentMethod: payload.paymentMethod.trim().slice(0, 80),
          items: firestoreItems,
          subtotal: Math.round(subtotal),
          discount: Math.round(payload.discount),
          shipping: Math.round(payload.shipping),
          total: Math.round(total),
          stage: 'confirmed',
          estimatedDelivery: '12–16 business days',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, orderPath);
      }
    }

    const newOrder: Order = {
      id: orderId,
      userId: firebaseUser?.uid,
      createdAt: new Date().toISOString().slice(0, 10),
      customerName: payload.customerName,
      customerEmail: payload.customerEmail,
      shippingAddress: payload.shippingAddress,
      paymentMethod: payload.paymentMethod,
      items: compactItems,
      subtotal,
      discount: payload.discount,
      shipping: payload.shipping,
      total,
      stage: 'confirmed',
      estimatedDelivery: firebaseUser ? '12–16 business days' : '12–16 business days (Local Preview)',
      isSampleData: !firebaseUser,
    };

    setOrders((prev) => [newOrder, ...prev]);
    clearCart();
    return newOrder;
  };

  const updateOrderStage = async (orderId: string, stage: OrderStage) => {
    const target = orders.find((o) => o.id === orderId);
    if (target && !target.isSampleData && firebaseUser && isAdmin) {
      const path = `orders/${orderId}`;
      try {
        await updateDoc(doc(db, 'orders', orderId), {
          stage,
          estimatedDelivery: stage === 'dispatched' ? 'Dispatched by ATELIER' : target.estimatedDelivery,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    }
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, stage } : o)));
    showToast(`Order ${orderId} updated to ${stage.replace('-', ' ')}.`);
  };

  const seedCatalogToFirestore = async () => {
    if (!isAdmin) {
      showToast('Admin verification required to seed catalog into Firestore.');
      return;
    }
    const batch = writeBatch(db);
    for (const prod of products.slice(0, 10)) {
      batch.set(doc(db, 'products', prod.id), serializeProductForFirestore(prod));
    }
    try {
      await batch.commit();
      setFirestoreProductIds(new Set(products.slice(0, 10).map((p) => p.id)));
      showToast('Catalog synchronized to Firestore database.');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'products');
    }
  };

  const addProduct = async (product: Product) => {
    if (isAdmin) {
      const path = `products/${product.id}`;
      try {
        await setDoc(doc(db, 'products', product.id), serializeProductForFirestore(product));
        setFirestoreProductIds((prev) => new Set([...prev, product.id]));
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    }
    setProducts((prev) => [product, ...prev]);
    showToast(`Added "${product.name}" to catalog.`);
  };

  const updateProductStock = async (productId: string, stock: number) => {
    const nextStock = Math.max(0, Math.min(10000, Math.round(stock)));
    setProducts((prev) => prev.map((p) => (p.id === productId ? { ...p, stock: nextStock } : p)));

    if (isAdmin) {
      const target = products.find((p) => p.id === productId);
      const path = `products/${productId}`;
      try {
        if (firestoreProductIds.has(productId)) {
          await updateDoc(doc(db, 'products', productId), {
            stock: nextStock,
            updatedAt: serverTimestamp(),
          });
        } else if (target) {
          await setDoc(doc(db, 'products', productId), serializeProductForFirestore({ ...target, stock: nextStock }));
          setFirestoreProductIds((prev) => new Set([...prev, productId]));
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    }
  };

  const updateProductPrice = async (productId: string, price: number) => {
    const nextPrice = Math.max(199, Math.min(500000, Math.round(price)));
    setProducts((prev) => prev.map((p) => (p.id === productId ? { ...p, price: nextPrice } : p)));

    if (isAdmin) {
      const target = products.find((p) => p.id === productId);
      const path = `products/${productId}`;
      try {
        if (firestoreProductIds.has(productId)) {
          await updateDoc(doc(db, 'products', productId), {
            price: nextPrice,
            updatedAt: serverTimestamp(),
          });
        } else if (target) {
          await setDoc(doc(db, 'products', productId), serializeProductForFirestore({ ...target, price: nextPrice }));
          setFirestoreProductIds((prev) => new Set([...prev, productId]));
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    }
  };

  const submitInquiry = async (payload: { name: string; email: string; topic: string; message: string }) => {
    if (!firebaseUser) {
      showToast('Concierge inquiry noted locally. Sign in with Google to track responses.');
      return;
    }
    const id = `INQ-${Date.now()}`;
    const path = `inquiries/${id}`;
    try {
      await setDoc(doc(db, 'inquiries', id), {
        id,
        userId: firebaseUser.uid,
        name: payload.name.trim().slice(0, 80),
        email: payload.email.trim().slice(0, 160),
        topic: payload.topic.trim().slice(0, 80),
        message: payload.message.trim().slice(0, 1200),
        status: 'open',
        createdAt: serverTimestamp(),
      });
      showToast('Concierge inquiry saved to ATELIER support.');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    }
  };

  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);
  const cartSubtotal = useMemo(() => cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0), [cart]);

  return (
    <AtelierContext.Provider
      value={{
        authReady,
        firebaseUser,
        isAdmin,
        signInWithGoogle,
        products,
        firestoreCatalogSynced: firestoreProductIds.size > 0,
        seedCatalogToFirestore,
        addProduct,
        updateProductStock,
        updateProductPrice,
        cart,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        cartCount,
        cartSubtotal,
        isCartOpen,
        setIsCartOpen,
        wishlist,
        toggleWishlist,
        isWishlisted,
        quickViewProduct,
        setQuickViewProduct,
        designDraft,
        updateDesignDraft,
        resetDesignDraft,
        savedDesigns,
        saveDesign,
        deleteSavedDesign,
        user,
        logoutUser,
        updateUserProfileDetails,
        updateUserMeasurements,
        addUserAddress,
        orders,
        placeOrder,
        updateOrderStage,
        submitInquiry,
        customers,
        toastMessage,
        showToast,
      }}
    >
      {children}
    </AtelierContext.Provider>
  );
}

export function useAtelier() {
  const ctx = useContext(AtelierContext);
  if (!ctx) throw new Error('useAtelier must be used inside AtelierProvider');
  return ctx;
}
