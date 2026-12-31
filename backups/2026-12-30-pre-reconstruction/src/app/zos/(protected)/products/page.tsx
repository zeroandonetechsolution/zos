import { headers } from 'next/headers';
import { getControlRoomSession } from '@/lib/control-room/auth';
import { requirePermission } from '@/lib/control-room/guards';
import { collectProductOperations } from '@/lib/zos/products';
import { ProductsConsole } from '@/components/control-room/ProductsConsole';

export const dynamic = 'force-dynamic';

export default async function ZosProductsPage() {
  const session = await getControlRoomSession(await headers());
  requirePermission(session, 'products.read');
  const data = await collectProductOperations().catch(() => ({ products: [], releases: [], milestones: [] }));

  return (
    <ProductsConsole
      products={data.products.map((p) => ({
        id: Number(p.id),
        name: String(p.name ?? ''),
        slug: String(p.slug ?? ''),
        tagline: p.tagline == null ? null : String(p.tagline),
        category: p.category == null ? null : String(p.category),
        development_status: String(p.development_status ?? ''),
        workflow_status: String(p.workflow_status ?? ''),
        featured: Boolean(p.featured),
        updated_at: p.updated_at == null ? null : String(p.updated_at),
        health: p.health as { score: number; missing: string[] },
      }))}
      releases={data.releases.map((r) => ({
        id: Number(r.id),
        product_id: Number(r.product_id),
        product_name: String(r.product_name ?? ''),
        version: String(r.version ?? ''),
        name: r.name == null ? null : String(r.name),
        status: String(r.status ?? 'planned'),
        release_date: r.release_date == null ? null : String(r.release_date),
        notes: r.notes == null ? null : String(r.notes),
      }))}
      milestones={data.milestones.map((m) => ({
        id: Number(m.id),
        product_id: Number(m.product_id),
        product_name: String(m.product_name ?? ''),
        title: String(m.title ?? ''),
        status: String(m.status ?? 'planned'),
        due_date: m.due_date == null ? null : String(m.due_date),
        notes: m.notes == null ? null : String(m.notes),
      }))}
      canManage={session?.permissions.includes('products.manage') ?? false}
    />
  );
}
