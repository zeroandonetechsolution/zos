import crypto from 'node:crypto';
import { getZosPool, zosQuery } from '@/lib/zos/database/db';
import { normalizeStoreCurrency } from './catalog';

export interface StoreListing {
  productSlug: string;
  individualPriceMinor: number | null;
  currency: string;
  preorderEnabled: boolean;
  isActive: boolean;
  downloadStorageKey: string | null;
  downloadFilename: string | null;
  downloadMime: string | null;
  updatedAt: string | null;
}

export interface StoreListingInput {
  individualPriceMinor: number | null;
  currency: string;
  preorderEnabled: boolean;
  isActive: boolean;
  downloadStorageKey: string | null;
  downloadFilename: string | null;
  downloadMime: string | null;
}

export interface StoreEntitlement {
  id: string;
  productSlug: string;
  productName: string;
  tier: string;
  entitlementStatus: string;
  orderId: string;
  orderStatus: string;
  amountMinor: number;
  currency: string;
  isPreorder: boolean;
  paidAt: string | null;
  createdAt: string;
  downloadStorageKey: string | null;
  downloadFilename: string | null;
  downloadMime: string | null;
}

export interface StoreOrderRecord {
  id: string;
  customer_id: number;
  product_slug: string;
  product_name: string;
  tier: string;
  amount_minor: number;
  currency: string;
  status: string;
  is_preorder: boolean;
  razorpay_order_id: string | null;
  razorpay_payment_id: string | null;
  created_at: string;
  paid_at: string | null;
}

export interface StoreAdminOrder {
  id: string;
  productSlug: string;
  productName: string;
  tier: string;
  amountMinor: number;
  currency: string;
  status: string;
  isPreorder: boolean;
  razorpayOrderId: string | null;
  razorpayPaymentId: string | null;
  createdAt: string;
  paidAt: string | null;
  customerEmail: string;
  customerName: string;
  entitlementId: string | null;
  entitlementStatus: string | null;
}

type Row = Record<string, unknown>;

function asString(value: unknown): string | null {
  return value == null ? null : String(value);
}

function asIso(value: unknown): string | null {
  if (!value) return null;
  const d = new Date(String(value));
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

export function defaultStoreListing(slug: string): StoreListing {
  return {
    productSlug: slug,
    individualPriceMinor: null,
    currency: 'INR',
    preorderEnabled: true,
    isActive: true,
    downloadStorageKey: null,
    downloadFilename: null,
    downloadMime: null,
    updatedAt: null,
  };
}

function mapListing(row: Row): StoreListing {
  return {
    productSlug: String(row.product_slug),
    individualPriceMinor:
      row.individual_price_minor == null ? null : Number(row.individual_price_minor),
    currency: String(row.currency || 'INR'),
    preorderEnabled: Boolean(row.preorder_enabled),
    isActive: Boolean(row.is_active),
    downloadStorageKey: asString(row.download_storage_key),
    downloadFilename: asString(row.download_filename),
    downloadMime: asString(row.download_mime),
    updatedAt: asIso(row.updated_at),
  };
}

export async function listStoreListingMap(): Promise<Map<string, StoreListing>> {
  try {
    const result = await zosQuery<Row>(
      `SELECT product_slug, individual_price_minor, currency, preorder_enabled, is_active,
              download_storage_key, download_filename, download_mime, updated_at
       FROM store_listings`,
    );
    return new Map(result.rows.map((row) => [String(row.product_slug), mapListing(row)]));
  } catch {
    return new Map();
  }
}

export async function getStoreListing(slug: string): Promise<StoreListing> {
  try {
    const result = await zosQuery<Row>(
      `SELECT product_slug, individual_price_minor, currency, preorder_enabled, is_active,
              download_storage_key, download_filename, download_mime, updated_at
       FROM store_listings WHERE product_slug=$1 LIMIT 1`,
      [slug],
    );
    if (result.rows[0]) return mapListing(result.rows[0]);
  } catch {
    // Defaults are returned when the store table has not been migrated yet.
  }
  return defaultStoreListing(slug);
}

export async function upsertStoreListing(
  slug: string,
  input: StoreListingInput,
  actorId?: number,
): Promise<StoreListing> {
  if (!/^[a-z0-9-]{1,100}$/.test(slug)) {
    throw new Error('Invalid product slug.');
  }
  const result = await zosQuery<Row>(
    `INSERT INTO store_listings (
       product_slug, individual_price_minor, currency, preorder_enabled, is_active,
       download_storage_key, download_filename, download_mime, updated_by, updated_at
     ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,now())
     ON CONFLICT (product_slug) DO UPDATE SET
       individual_price_minor=EXCLUDED.individual_price_minor,
       currency=EXCLUDED.currency,
       preorder_enabled=EXCLUDED.preorder_enabled,
       is_active=EXCLUDED.is_active,
       download_storage_key=EXCLUDED.download_storage_key,
       download_filename=EXCLUDED.download_filename,
       download_mime=EXCLUDED.download_mime,
       updated_by=EXCLUDED.updated_by,
       updated_at=now()
     RETURNING product_slug, individual_price_minor, currency, preorder_enabled, is_active,
               download_storage_key, download_filename, download_mime, updated_at`,
    [
      slug,
      input.individualPriceMinor,
      normalizeStoreCurrency(input.currency),
      input.preorderEnabled,
      input.isActive,
      input.downloadStorageKey,
      input.downloadFilename,
      input.downloadMime,
      actorId ?? null,
    ],
  );
  return mapListing(result.rows[0] as Row);
}

export function parseStoreListingPayload(body: Record<string, unknown>): StoreListingInput {
  const rawPrice = body.individualPrice;
  let individualPriceMinor: number | null = null;
  if (rawPrice !== null && rawPrice !== undefined && String(rawPrice).trim() !== '') {
    const numeric = Number(String(rawPrice).replace(/,/g, '').trim());
    if (!Number.isFinite(numeric) || numeric <= 0) {
      throw new Error('Individual price must be a positive amount, or blank for Price coming soon.');
    }
    if (numeric > 1_000_000) {
      throw new Error('Individual price is too large.');
    }
    individualPriceMinor = Math.round(numeric * 100);
    if (individualPriceMinor <= 0) throw new Error('Individual price is too small.');
  }

  const clean = (value: unknown, max: number, label: string): string | null => {
    if (value == null) return null;
    const text = String(value).trim();
    if (!text) return null;
    if (text.length > max) throw new Error(`${label} is too long.`);
    return text;
  };

  const downloadStorageKey = clean(body.downloadStorageKey, 500, 'Download storage key');
  const downloadFilename = clean(body.downloadFilename, 200, 'Download filename');
  const downloadMime = clean(body.downloadMime, 120, 'Download MIME type');

  if (downloadFilename && /[\\/\r\n"]/.test(downloadFilename)) {
    throw new Error('Download filename must not contain slashes, quotes, or newlines.');
  }
  if (downloadMime && !/^[a-z0-9.+-]+\/[a-z0-9.+-]+$/i.test(downloadMime)) {
    throw new Error('Download MIME type is not valid.');
  }

  return {
    individualPriceMinor,
    currency: normalizeStoreCurrency(body.currency),
    preorderEnabled: body.preorderEnabled !== false,
    isActive: body.isActive !== false,
    downloadStorageKey,
    downloadFilename,
    downloadMime,
  };
}

export async function findActiveEntitlement(
  customerId: number,
  productSlug: string,
  tier = 'individual',
): Promise<{ id: string } | null> {
  try {
    const result = await zosQuery<{ id: string }>(
      `SELECT id FROM store_entitlements
       WHERE customer_id=$1 AND product_slug=$2 AND tier=$3 AND status='active'
       LIMIT 1`,
      [customerId, productSlug, tier],
    );
    return result.rows[0] ?? null;
  } catch {
    return null;
  }
}

export async function createPendingStoreOrder(input: {
  id: string;
  customerId: number;
  productSlug: string;
  productName: string;
  tier: string;
  amountMinor: number;
  currency: string;
  isPreorder: boolean;
  razorpayOrderId: string;
  notes?: Record<string, unknown>;
}): Promise<StoreOrderRecord> {
  const result = await zosQuery<Row>(
    `INSERT INTO store_orders (
       id, customer_id, product_slug, product_name, tier, amount_minor, currency, status,
       is_preorder, razorpay_order_id, notes, created_at, updated_at
     ) VALUES ($1,$2,$3,$4,$5,$6,$7,'pending',$8,$9,$10,now(),now())
     RETURNING *`,
    [
      input.id,
      input.customerId,
      input.productSlug,
      input.productName,
      input.tier,
      input.amountMinor,
      input.currency,
      input.isPreorder,
      input.razorpayOrderId,
      input.notes ? JSON.stringify(input.notes) : null,
    ],
  );
  return result.rows[0] as unknown as StoreOrderRecord;
}

export async function findStoreOrderForCustomer(
  orderId: string,
  customerId: number,
): Promise<StoreOrderRecord | null> {
  const result = await zosQuery<Row>(
    `SELECT * FROM store_orders WHERE id=$1 AND customer_id=$2 LIMIT 1`,
    [orderId, customerId],
  );
  return (result.rows[0] as unknown as StoreOrderRecord | undefined) ?? null;
}

export async function findStoreOrderByRazorpayId(
  razorpayOrderId: string,
): Promise<StoreOrderRecord | null> {
  const result = await zosQuery<Row>(
    `SELECT * FROM store_orders WHERE razorpay_order_id=$1 LIMIT 1`,
    [razorpayOrderId],
  );
  return (result.rows[0] as unknown as StoreOrderRecord | undefined) ?? null;
}

export async function markStoreOrderFailed(orderId: string, reason: string) {
  await zosQuery(
    `UPDATE store_orders SET status='failed', failure_reason=$2, updated_at=now()
     WHERE id=$1 AND status='pending'`,
    [orderId, reason.slice(0, 300)],
  ).catch(() => {});
}

export async function fulfillStoreOrder(
  orderId: string,
  paymentId: string | null,
): Promise<{ order: StoreOrderRecord; entitlementId: string | null; alreadyPaid: boolean } | null> {
  const client = (await getZosPool().connect()) as {
    query<R = Row>(text: string, params?: unknown[]): Promise<{ rows: R[] }>;
    release(): void;
  };
  try {
    await client.query('BEGIN');
    const orderRes = await client.query<StoreOrderRecord>(
      `SELECT * FROM store_orders WHERE id=$1 FOR UPDATE`,
      [orderId],
    );
    const order = orderRes.rows[0];
    if (!order) {
      await client.query('ROLLBACK');
      return null;
    }

    if (order.status === 'paid') {
      const entitlement = await client.query<{ id: string }>(
        `SELECT id FROM store_entitlements WHERE order_id=$1 LIMIT 1`,
        [orderId],
      );
      await client.query('COMMIT');
      return { order, entitlementId: entitlement.rows[0]?.id ?? null, alreadyPaid: true };
    }

    await client.query(
      `UPDATE store_orders
       SET status='paid', razorpay_payment_id=COALESCE($2, razorpay_payment_id),
           paid_at=now(), updated_at=now(), failure_reason=NULL
       WHERE id=$1`,
      [orderId, paymentId],
    );

    const existing = await client.query<{ id: string }>(
      `SELECT id FROM store_entitlements
       WHERE customer_id=$1 AND product_slug=$2 AND tier=$3 AND status='active'
       LIMIT 1`,
      [order.customer_id, order.product_slug, order.tier],
    );

    let entitlementId = existing.rows[0]?.id ?? null;
    if (!entitlementId) {
      const inserted = await client.query<{ id: string }>(
        `INSERT INTO store_entitlements (id, customer_id, product_slug, tier, order_id, status)
         VALUES ($1,$2,$3,$4,$5,'active')
         ON CONFLICT DO NOTHING
         RETURNING id`,
        [
          crypto.randomUUID(),
          order.customer_id,
          order.product_slug,
          order.tier,
          orderId,
        ],
      );
      entitlementId = inserted.rows[0]?.id ?? null;
      if (!entitlementId) {
        const retry = await client.query<{ id: string }>(
          `SELECT id FROM store_entitlements
           WHERE customer_id=$1 AND product_slug=$2 AND tier=$3 AND status='active'
           LIMIT 1`,
          [order.customer_id, order.product_slug, order.tier],
        );
        entitlementId = retry.rows[0]?.id ?? null;
      }
    }

    await client.query('COMMIT');
    return { order, entitlementId, alreadyPaid: false };
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}

export async function getCustomerEntitlements(
  customerId: number,
): Promise<StoreEntitlement[]> {
  try {
    const result = await zosQuery<Row>(
      `SELECT e.id, e.product_slug, e.tier, e.status AS entitlement_status, e.order_id,
              e.created_at AS entitlement_created_at,
              o.product_name, o.amount_minor, o.currency, o.status AS order_status,
              o.is_preorder, o.paid_at,
              l.download_storage_key, l.download_filename, l.download_mime
       FROM store_entitlements e
       JOIN store_orders o ON o.id = e.order_id
       LEFT JOIN store_listings l ON l.product_slug = e.product_slug
       WHERE e.customer_id=$1 AND e.status='active'
       ORDER BY e.created_at DESC`,
      [customerId],
    );
    return result.rows.map((row) => ({
      id: String(row.id),
      productSlug: String(row.product_slug),
      productName: String(row.product_name ?? row.product_slug),
      tier: String(row.tier ?? 'individual'),
      entitlementStatus: String(row.entitlement_status ?? 'active'),
      orderId: String(row.order_id),
      orderStatus: String(row.order_status ?? 'paid'),
      amountMinor: Number(row.amount_minor ?? 0),
      currency: String(row.currency ?? 'INR'),
      isPreorder: Boolean(row.is_preorder),
      paidAt: asIso(row.paid_at),
      createdAt: asIso(row.entitlement_created_at) ?? new Date().toISOString(),
      downloadStorageKey: asString(row.download_storage_key),
      downloadFilename: asString(row.download_filename),
      downloadMime: asString(row.download_mime),
    }));
  } catch {
    return [];
  }
}

export async function getStoreEntitlementForDownload(
  entitlementId: string,
  customerId: number,
): Promise<StoreEntitlement | null> {
  if (!/^[0-9a-f-]{36}$/i.test(entitlementId)) return null;
  try {
    const result = await zosQuery<Row>(
      `SELECT e.id, e.product_slug, e.tier, e.status AS entitlement_status, e.order_id,
              e.created_at AS entitlement_created_at,
              o.product_name, o.amount_minor, o.currency, o.status AS order_status,
              o.is_preorder, o.paid_at,
              l.download_storage_key, l.download_filename, l.download_mime
       FROM store_entitlements e
       JOIN store_orders o ON o.id = e.order_id
       LEFT JOIN store_listings l ON l.product_slug = e.product_slug
       WHERE e.id=$1 AND e.customer_id=$2 AND e.status='active'
       LIMIT 1`,
      [entitlementId, customerId],
    );
    const row = result.rows[0];
    if (!row) return null;
    return {
      id: String(row.id),
      productSlug: String(row.product_slug),
      productName: String(row.product_name ?? row.product_slug),
      tier: String(row.tier ?? 'individual'),
      entitlementStatus: String(row.entitlement_status ?? 'active'),
      orderId: String(row.order_id),
      orderStatus: String(row.order_status ?? 'paid'),
      amountMinor: Number(row.amount_minor ?? 0),
      currency: String(row.currency ?? 'INR'),
      isPreorder: Boolean(row.is_preorder),
      paidAt: asIso(row.paid_at),
      createdAt: asIso(row.entitlement_created_at) ?? new Date().toISOString(),
      downloadStorageKey: asString(row.download_storage_key),
      downloadFilename: asString(row.download_filename),
      downloadMime: asString(row.download_mime),
    };
  } catch {
    return null;
  }
}

export async function listRecentStoreOrders(limit = 50): Promise<StoreAdminOrder[]> {
  const capped = Math.min(200, Math.max(1, Math.floor(limit)));
  try {
    const result = await zosQuery<Row>(
      `SELECT o.id, o.product_slug, o.product_name, o.tier, o.amount_minor, o.currency,
              o.status, o.is_preorder, o.razorpay_order_id, o.razorpay_payment_id,
              o.created_at, o.paid_at,
              c.email AS customer_email, c.full_name AS customer_name,
              e.id AS entitlement_id, e.status AS entitlement_status
       FROM store_orders o
       JOIN store_customers c ON c.id = o.customer_id
       LEFT JOIN store_entitlements e ON e.order_id = o.id
       ORDER BY o.created_at DESC
       LIMIT $1`,
      [capped],
    );
    return result.rows.map((row) => ({
      id: String(row.id),
      productSlug: String(row.product_slug),
      productName: String(row.product_name),
      tier: String(row.tier ?? 'individual'),
      amountMinor: Number(row.amount_minor ?? 0),
      currency: String(row.currency ?? 'INR'),
      status: String(row.status ?? 'pending'),
      isPreorder: Boolean(row.is_preorder),
      razorpayOrderId: asString(row.razorpay_order_id),
      razorpayPaymentId: asString(row.razorpay_payment_id),
      createdAt: asIso(row.created_at) ?? new Date().toISOString(),
      paidAt: asIso(row.paid_at),
      customerEmail: String(row.customer_email ?? ''),
      customerName: String(row.customer_name ?? ''),
      entitlementId: asString(row.entitlement_id),
      entitlementStatus: asString(row.entitlement_status),
    }));
  } catch {
    return [];
  }
}
