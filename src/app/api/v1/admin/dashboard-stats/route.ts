import { NextResponse } from 'next/server';
import { getPayloadClient } from '@/lib/payload';
import { isAdminUser } from '@/lib/rbac';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(request: Request): Promise<NextResponse> {
  try {
    const payload = await getPayloadClient();
    const authResult = await payload.auth({ headers: request.headers });
    const user = authResult.user as { role?: string; accountStatus?: string } | null;

    if (!isAdminUser(user)) {
      return NextResponse.json(
        { error: 'Authentication required.' },
        { status: 401 },
      );
    }

    const [
      products,
      technologies,
      research,
      articles,
      news,
      careers,
      pages,
    ] = await Promise.all([
      payload.find({ collection: 'products', limit: 1, overrideAccess: true }),
      payload.find({ collection: 'technologies', limit: 1, overrideAccess: true }),
      payload.find({ collection: 'research', limit: 1, overrideAccess: true }),
      payload.find({ collection: 'articles', limit: 1, overrideAccess: true }),
      payload.find({ collection: 'news', limit: 1, overrideAccess: true }),
      payload.find({ collection: 'careers', limit: 1, overrideAccess: true }),
      payload.find({ collection: 'pages', limit: 1, overrideAccess: true }),
    ]);

    const [publishedProducts, draftProducts] = await Promise.all([
      payload.find({ collection: 'products', where: { workflowStatus: { equals: 'published' } }, limit: 0, overrideAccess: true }),
      payload.find({ collection: 'products', where: { workflowStatus: { equals: 'draft' } }, limit: 0, overrideAccess: true }),
    ]);

    return NextResponse.json({
      collections: {
        pages: pages.totalDocs,
        products: products.totalDocs,
        technologies: technologies.totalDocs,
        research: research.totalDocs,
        articles: articles.totalDocs,
        news: news.totalDocs,
        careers: careers.totalDocs,
      },
      products: {
        total: products.totalDocs,
        published: publishedProducts.totalDocs,
        draft: draftProducts.totalDocs,
      },
      status: 'healthy',
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error('[ADMIN_DASHBOARD_STATS_ERROR]', err);
    return NextResponse.json(
      { error: 'Dashboard stats unavailable.' },
      { status: 500 },
    );
  }
}
