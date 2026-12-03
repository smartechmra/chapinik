"use client";

import { getApp, getApps, initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Timestamp,
} from "firebase/firestore";
import firebaseConfig from "../../firebase-applet-config.json";
import type { MockupKind } from "@/data/products";
import type { QuoteItem } from "@/store/useQuoteStore";

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });

export const BOOTSTRAPPED_ADMIN_EMAIL = "mancirus@gmail.com";

export enum OperationType {
  CREATE = "create",
  UPDATE = "update",
  DELETE = "delete",
  LIST = "list",
  GET = "get",
  WRITE = "write",
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error("Firestore Error: ", JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

let connectionTested = false;
export async function testConnection() {
  if (connectionTested || typeof window === "undefined") return;
  connectionTested = true;
  try {
    await getDocFromServer(doc(db, "test", "connection"));
  } catch (error) {
    if (error instanceof Error && error.message.includes("the client is offline")) {
      console.error("Please check your Firebase configuration.");
    }
  }
}

export type OrderStatus = "submitted" | "reviewing" | "proofing" | "production" | "shipped" | "cancelled";

export interface FirestoreOrder {
  ownerId: string;
  trackingCode: string;
  companyName: string;
  status: OrderStatus;
  itemCount: number;
  totalAmount: number;
  maxLeadDays: number;
  note: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface FirestoreOrderItem {
  id: string;
  orderId: string;
  ownerId: string;
  productSlug: string;
  productName: string;
  materialName: string;
  methodName: string;
  qty: number;
  unit: string;
  rush: boolean;
  unitPrice: number;
  total: number;
  leadDays: number;
  specs: string[];
  createdAt?: Timestamp | null;
}

export interface FirestoreOrderContact {
  orderId: string;
  ownerId: string;
  contactName: string;
  phone: string;
  email: string;
  city: string;
  createdAt?: Timestamp | null;
}

export interface CloudSavedDesign {
  id: string;
  ownerId: string;
  title: string;
  prompt: string;
  mockup: MockupKind;
  thumbnail: string;
  createdAt?: Timestamp | null;
}

// Blueprint-synchronized bounds (verbatim from firebase-blueprint.json)
export const LIMITS = {
  companyName: 120,
  note: 500,
  contactName: 100,
  phone: 24,
  email: 120,
  city: 60,
  specsCount: 10,
  specLength: 160,
  designTitle: 120,
  designPrompt: 400,
  designThumbnail: 200000,
  maxOrderItems: 30,
} as const;

const TRACKING_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function generateTrackingCode(): string {
  const bytes = new Uint8Array(6);
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  let suffix = "";
  for (let i = 0; i < bytes.length; i++) {
    suffix += TRACKING_ALPHABET[bytes[i] % TRACKING_ALPHABET.length];
  }
  return `CNK-${suffix}`;
}

function sanitizeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 64);
  return cleaned || `id_${Date.now()}`;
}

export async function submitOrderToFirestore(input: {
  items: QuoteItem[];
  companyName: string;
  contactName: string;
  phone: string;
  email: string;
  city: string;
  note: string;
}): Promise<string> {
  const user = auth.currentUser;
  if (!user) throw new Error("برای ثبت سفارش ابتدا وارد حساب گوگل شوید.");

  const safeItems = input.items.slice(0, LIMITS.maxOrderItems);
  if (safeItems.length === 0) throw new Error("سبد استعلام خالی است.");

  const trackingCode = generateTrackingCode();
  const orderPath = `orders/${trackingCode}`;
  const orderRef = doc(db, "orders", trackingCode);
  const contactRef = doc(db, "orders", trackingCode, "private", "contact");

  const companyName = input.companyName.trim().slice(0, LIMITS.companyName) || input.contactName.trim().slice(0, LIMITS.companyName);
  const contactName = input.contactName.trim().slice(0, LIMITS.contactName);
  const phone = input.phone.trim().slice(0, LIMITS.phone);
  const email = (input.email.trim() || user.email || "").slice(0, LIMITS.email);
  const city = input.city.trim().slice(0, LIMITS.city);
  const note = input.note.trim().slice(0, LIMITS.note);

  if (contactName.length < 2) throw new Error("نام و نام خانوادگی حداقل ۲ حرف باشد.");
  if (phone.length < 7) throw new Error("شماره تماس معتبر وارد کنید.");
  if (city.length < 2) throw new Error("نام شهر را وارد کنید.");

  const totalAmount = safeItems.reduce((sum, i) => sum + Math.max(0, Math.round(i.total)), 0);
  const maxLeadDays = Math.min(60, Math.max(1, ...safeItems.map((i) => Math.round(i.leadDays) || 1)));

  const batch = writeBatch(db);
  const now = serverTimestamp();

  batch.set(orderRef, {
    ownerId: user.uid,
    trackingCode,
    companyName,
    status: "submitted",
    itemCount: safeItems.length,
    totalAmount,
    maxLeadDays,
    note,
    createdAt: now,
    updatedAt: now,
  });

  batch.set(contactRef, {
    orderId: trackingCode,
    ownerId: user.uid,
    contactName,
    phone,
    email,
    city,
    createdAt: now,
  });

  safeItems.forEach((item, idx) => {
    const itemId = sanitizeId(`item_${idx + 1}_${item.id}`);
    const itemRef = doc(db, "orders", trackingCode, "items", itemId);
    const specs = (item.specs ?? [])
      .filter((s): s is string => typeof s === "string" && s.trim().length > 0)
      .slice(0, LIMITS.specsCount)
      .map((s) => s.trim().slice(0, LIMITS.specLength));

    batch.set(itemRef, {
      orderId: trackingCode,
      ownerId: user.uid,
      productSlug: item.productSlug.slice(0, 80),
      productName: item.productName.slice(0, 120),
      materialName: item.materialName.slice(0, 80),
      methodName: item.methodName.slice(0, 80),
      qty: Math.min(100000, Math.max(1, Math.round(item.qty))),
      unit: item.unit.slice(0, 20),
      rush: Boolean(item.rush),
      unitPrice: Math.max(0, Math.round(item.unitPrice)),
      total: Math.max(0, Math.round(item.total)),
      leadDays: Math.min(60, Math.max(1, Math.round(item.leadDays) || 1)),
      specs,
      createdAt: now,
    });
  });

  try {
    await batch.commit();
    return trackingCode;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, orderPath);
  }
}

export async function fetchOrderDetails(orderId: string, isAdminView = false): Promise<{
  order: FirestoreOrder;
  items: FirestoreOrderItem[];
  contact: FirestoreOrderContact | null;
} | null> {
  const user = auth.currentUser;
  if (!user) return null;
  const safeOrderId = orderId.trim().toUpperCase();
  if (!/^CNK-[A-Z0-9]{6,12}$/.test(safeOrderId)) return null;

  const orderPath = `orders/${safeOrderId}`;
  let orderSnap;
  try {
    orderSnap = await getDoc(doc(db, "orders", safeOrderId));
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, orderPath);
  }
  if (!orderSnap.exists()) return null;
  const order = orderSnap.data() as FirestoreOrder;

  const itemsPath = `orders/${safeOrderId}/items`;
  let items: FirestoreOrderItem[] = [];
  try {
    const itemsQuery = isAdminView
      ? query(collection(db, "orders", safeOrderId, "items"), orderBy("createdAt", "asc"))
      : query(collection(db, "orders", safeOrderId, "items"), where("ownerId", "==", user.uid));
    const snap = await getDocs(itemsQuery);
    items = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<FirestoreOrderItem, "id">) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, itemsPath);
  }

  let contact: FirestoreOrderContact | null = null;
  const contactPath = `orders/${safeOrderId}/private/contact`;
  try {
    const cSnap = await getDoc(doc(db, "orders", safeOrderId, "private", "contact"));
    if (cSnap.exists()) contact = cSnap.data() as FirestoreOrderContact;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, contactPath);
  }

  return { order, items, contact };
}

export async function updateOrderNote(orderId: string, note: string): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    await updateDoc(doc(db, "orders", orderId), {
      note: note.trim().slice(0, LIMITS.note),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function cancelSubmittedOrder(orderId: string): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    await updateDoc(doc(db, "orders", orderId), {
      status: "cancelled",
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminUpdateOrderStatus(orderId: string, status: OrderStatus): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    await updateDoc(doc(db, "orders", orderId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

/** فشرده‌سازی پیش‌نمایش طرح برای ذخیره ایمن در Firestore (حداکثر ۲۰۰ کیلوبایت) */
async function compressThumbnail(src: string): Promise<string> {
  if (src.length <= LIMITS.designThumbnail) return src;
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, 360 / Math.max(img.naturalWidth || 360, img.naturalHeight || 360));
      const c = document.createElement("canvas");
      c.width = Math.max(1, Math.round((img.naturalWidth || 360) * scale));
      c.height = Math.max(1, Math.round((img.naturalHeight || 360) * scale));
      const ctx = c.getContext("2d");
      if (!ctx) return resolve("");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(img, 0, 0, c.width, c.height);
      const jpeg = c.toDataURL("image/jpeg", 0.72);
      resolve(jpeg.length <= LIMITS.designThumbnail ? jpeg : "");
    };
    img.onerror = () => resolve("");
    img.src = src;
  });
}

export async function saveCloudDesign(design: { id: string; title: string; prompt: string; image: string; mockup?: MockupKind }): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  const designId = sanitizeId(design.id);
  const path = `users/${user.uid}/designs/${designId}`;
  const thumbnail = await compressThumbnail(design.image);
  try {
    await setDoc(doc(db, "users", user.uid, "designs", designId), {
      ownerId: user.uid,
      title: design.title.trim().slice(0, LIMITS.designTitle) || "طرح چاپی",
      prompt: design.prompt.trim().slice(0, LIMITS.designPrompt),
      mockup: design.mockup ?? "tshirt",
      thumbnail,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteCloudDesign(designId: string): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  const safeId = sanitizeId(designId);
  const path = `users/${user.uid}/designs/${safeId}`;
  try {
    await deleteDoc(doc(db, "users", user.uid, "designs", safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
