/* Static public content layer (CMS eliminated). */
import data from '@/content/site-content.json';
import { filterInstitutionalSocialLinks } from '@/lib/social-links';

type AnyRow = Record<string, unknown>;

const settings = (data as AnyRow).siteSettings as AnyRow | null;
const navs = ((data as AnyRow).navigation as AnyRow[]) || [];
const pages = ((data as AnyRow).pages as AnyRow[]) || [];
const products = ((data as AnyRow).products as AnyRow[]) || [];
const technologies = ((data as AnyRow).technologies as AnyRow[]) || [];
const research = ((data as AnyRow).research as AnyRow[]) || [];
const articles = ((data as AnyRow).articles as AnyRow[]) || [];
const news = ((data as AnyRow).news as AnyRow[]) || [];
const careers = ((data as AnyRow).careers as AnyRow[]) || [];

function asStr(v: unknown): string | undefined { return typeof v === 'string' ? v : v == null ? undefined : String(v); }
function asBool(v: unknown): boolean { return Boolean(v); }
function published(row: AnyRow) { return row.workflow_status === 'published'; }
function bySlug(rows: AnyRow[], slug: string) { return rows.find((r) => r.slug === slug && published(r)) || null; }

const DEFAULT_SETTINGS = {
  companyName: 'ZERO & ONE',
  legalName: 'ZERO & ONE',
  proposedLegalName: 'ZERO & ONE Tech Solution Private Limited',
  slogan: 'Build From Zero, Powered By Innovation.',
  heroHeadline: 'Turning Ideas Into Practical Technology.',
  heroSupportingText: 'ZERO & ONE is an emerging multi-product technology company developing software products, AI applications, LLM-based systems, intelligent automation platforms, fintech and other innovative digital products.',
  closingHeadline: 'Every Meaningful Product Begins at Zero.',
  contactEmail: undefined as string | undefined,
  contactPhone: undefined as string | undefined,
  pressEmail: undefined as string | undefined,
  careersEmail: undefined as string | undefined,
  headquartersLabel: undefined as string | undefined,
  socialLinks: [] as Array<{ platform: string; url: string; label?: string }>,
  seoDefaults: {
    defaultTitle: 'ZERO & ONE | Multi-Product Technology Company',
    titleSuffix: ' | ZERO & ONE',
    defaultDescription:
      'ZERO & ONE is an emerging multi-product technology company developing software products, AI applications, LLM-based systems, intelligent automation and fintech.',
  },
};

export async function getSiteSettings() {
  const row = settings;
  if (!row) return DEFAULT_SETTINGS;
  const links = ((row.socialLinks as AnyRow[]) || []);
  return {
    companyName: asStr(row.company_name) || DEFAULT_SETTINGS.companyName,
    legalName: asStr(row.legal_name) || DEFAULT_SETTINGS.legalName,
    proposedLegalName: asStr(row.proposed_legal_name) || DEFAULT_SETTINGS.proposedLegalName,
    slogan: asStr(row.slogan) || DEFAULT_SETTINGS.slogan,
    heroHeadline: asStr(row.hero_headline) || DEFAULT_SETTINGS.heroHeadline,
    heroSupportingText: asStr(row.hero_supporting_text) || DEFAULT_SETTINGS.heroSupportingText,
    closingHeadline: asStr(row.closing_headline) || DEFAULT_SETTINGS.closingHeadline,
    contactEmail: asStr(row.contact_email),
    contactPhone: asStr(row.contact_phone),
    pressEmail: asStr(row.press_email),
    careersEmail: asStr(row.careers_email),
    headquartersLabel: asStr(row.headquarters_label),
    socialLinks: filterInstitutionalSocialLinks(
      links.map((l) => ({ platform: asStr(l.platform) || '', url: asStr(l.url) || '', label: asStr(l.label) })),
    ),
    seoDefaults: {
      defaultTitle: asStr(row.seo_defaults_default_title) || DEFAULT_SETTINGS.seoDefaults.defaultTitle,
      titleSuffix: asStr(row.seo_defaults_title_suffix) || DEFAULT_SETTINGS.seoDefaults.titleSuffix,
      defaultDescription: asStr(row.seo_defaults_default_description),
    },
  };
}

export type NavigationItem = { label: string; href: string; description?: string; isExternal?: boolean; children?: NavigationItem[] };

export async function getNavigationByLocation(location: string): Promise<NavigationItem[]> {
  const nav = navs.find((n) => n.location === location && n.is_active !== false);
  const items = ((nav?.items as AnyRow[]) || []);
  return items.map((it) => {
    const children = ((it.children as AnyRow[]) || []).map((c) => ({
      label: asStr(c.label) ?? '',
      href: asStr(c.href) ?? '#',
      description: asStr(c.description),
      isExternal: Boolean(c.is_external),
    }));
    return {
      label: asStr(it.label) ?? '',
      href: asStr(it.href) ?? '#',
      description: asStr(it.description),
      isExternal: Boolean(it.is_external),
      ...(children.length ? { children } : {}),
    };
  });
}

function mapPage(row: AnyRow | null) {
  if (!row) return null;
  return {
    ...row,
    title: asStr(row.title) ?? '',
    slug: asStr(row.slug) ?? '',
    excerpt: asStr(row.excerpt),
    routePath: asStr(row.route_path) ?? '',
    heroHeadline: asStr(row.hero_headline),
    heroSubheadline: asStr(row.hero_subheadline),
    heroImage: row.hero_image_url ? { url: asStr(row.hero_image_url) ?? '', alt: asStr(row.hero_image_alt) || '' } : (row.hero_image_id ?? null),
    bodyMarkdown: asStr(row.body_markdown),
    workflowStatus: asStr(row.workflow_status),
    publishedAt: row.published_at ?? undefined,
    sectionGroup: asStr(row.section_group),
    seo: { title: asStr(row.seo_title), description: asStr(row.seo_description), canonicalUrl: asStr(row.seo_canonical_url), noIndex: asBool(row.seo_no_index) },
  };
}

export async function getPublishedPageByPath(routePath: string) {
  return mapPage(pages.find((p) => p.route_path === routePath && published(p)) || null);
}
export async function getPublishedPagesForSitemap() {
  return pages
    .filter((p) => published(p) && asStr(p.route_path) && !asBool(p.seo_no_index))
    .map((p) => ({ routePath: asStr(p.route_path) ?? '', updatedAt: asStr(p.updated_at) }))
    .filter((p) => p.routePath.startsWith('/'));
}

function mapProduct(row: AnyRow | null) {
  if (!row) return null;
  const relatedTechnologyId = row.related_technology_id;
  const relatedTechRow =
    relatedTechnologyId == null
      ? null
      : technologies.find((t) => t.id === relatedTechnologyId && published(t)) || null;
  const relatedTechnology = relatedTechRow
    ? {
        id: relatedTechRow.id,
        slug: asStr(relatedTechRow.slug) ?? '',
        name: asStr(relatedTechRow.name) ?? '',
      }
    : null;
  return {
    ...row,
    name: asStr(row.name) ?? '', slug: asStr(row.slug) ?? '', tagline: asStr(row.tagline), category: asStr(row.category) ?? '',
    introduction: asStr(row.introduction) ?? '', developmentStatus: asStr(row.development_status) ?? 'in_development',
    heroImage: row.hero_image_id ?? null, workflowStatus: asStr(row.workflow_status), publishedAt: row.published_at ?? undefined, updatedAt: row.updated_at ?? undefined,
    problemStatement: asStr(row.problem_statement), vision: asStr(row.vision), architectureSummary: asStr(row.architecture_summary),
    documentationSummary: asStr(row.documentation_summary), releaseInfo: asStr(row.release_info), relatedTechnology,
    features: row.features || [], architectureLayers: row.architectureLayers || [], demonstrations: row.demonstrations || [],
    seo: { title: asStr(row.seo_title), description: asStr(row.seo_description), canonicalUrl: asStr(row.seo_canonical_url), noIndex: asBool(row.seo_no_index) },
  };
}
function mapArticle(row: AnyRow | null) {
  if (!row) return null;
  const base: AnyRow = {
    ...row,
    title: asStr(row.title) ?? '', slug: asStr(row.slug) ?? '', excerpt: asStr(row.excerpt), heroHeadline: asStr(row.hero_headline),
    featuredImage: row.featured_image_url ? { url: asStr(row.featured_image_url), alt: asStr(row.featured_image_alt) } : (row.featured_image_id ?? null),
    workflowStatus: asStr(row.workflow_status), publishedAt: row.published_at ?? undefined, publishedDate: row.published_at || row.published_date, updatedAt: row.updated_at ?? undefined,
    authorName: asStr(row.author_name), category: row.category_name ? { name: asStr(row.category_name), slug: asStr(row.category_slug) } : null,
    readingTimeMinutes: row.reading_time_minutes == null ? undefined : Number(row.reading_time_minutes),
    summary: asStr(row.summary) ?? asStr(row.excerpt),
    bodyMarkdown: asStr(row.body_markdown),
    seo: { title: asStr(row.seo_title), description: asStr(row.seo_description), canonicalUrl: asStr(row.seo_canonical_url), noIndex: asBool(row.seo_no_index) },
  };
  return base;
}
function mapNews(row: AnyRow | null) {
  if (!row) return null;
  return { ...row, title: asStr(row.title) ?? '', slug: asStr(row.slug) ?? '', excerpt: asStr(row.excerpt), summary: asStr(row.summary), announcementType: asStr(row.announcement_type) ?? 'company_news', heroHeadline: asStr(row.hero_headline), featuredImage: row.featured_image_url ? { url: asStr(row.featured_image_url), alt: asStr(row.featured_image_alt) } : (row.featured_image_id ?? null), workflowStatus: asStr(row.workflow_status), publishedDate: row.published_date || row.published_at, publishedAt: row.published_at ?? undefined, updatedAt: row.updated_at ?? undefined, bodyMarkdown: asStr(row.body_markdown), seo: { title: asStr(row.seo_title), description: asStr(row.seo_description), canonicalUrl: asStr(row.seo_canonical_url), noIndex: asBool(row.seo_no_index) } };
}
function mapResearch(row: AnyRow | null) {
  if (!row) return null;
  return { ...row, title: asStr(row.title) ?? '', slug: asStr(row.slug) ?? '', abstract: asStr(row.abstract), summary: asStr(row.summary), researchArea: asStr(row.research_area), heroHeadline: asStr(row.hero_headline), featuredImage: row.featured_image_id ?? null, workflowStatus: asStr(row.workflow_status), publishedDate: row.published_date || row.published_at, publishedAt: row.published_at ?? undefined, updatedAt: row.updated_at ?? undefined, authors: row.authors || [], bodyMarkdown: asStr(row.body_markdown), seo: { title: asStr(row.seo_title), description: asStr(row.seo_description), canonicalUrl: asStr(row.seo_canonical_url), noIndex: asBool(row.seo_no_index) } };
}
function mapTech(row: AnyRow | null) {
  if (!row) return null;
  return {
    ...row,
    name: asStr(row.name) ?? '',
    slug: asStr(row.slug) ?? '',
    shortTagline: asStr(row.short_tagline) ?? asStr(row.shortTagline),
    iconKey: asStr(row.icon_key) ?? asStr(row.iconKey),
    summary: asStr(row.summary),
    description: asStr(row.description),
    overviewMarkdown: asStr(row.overview_markdown) ?? asStr(row.overviewMarkdown),
    researchFocus: asStr(row.research_focus) ?? asStr(row.researchFocus),
    heroHeadline: asStr(row.hero_headline),
    heroImage: row.hero_image_id ?? null,
    workflowStatus: asStr(row.workflow_status),
    publishedAt: row.published_at ?? undefined,
    capabilities: row.capabilities || [],
    bodyMarkdown: asStr(row.body_markdown),
    seo: { title: asStr(row.seo_title), description: asStr(row.seo_description), canonicalUrl: asStr(row.seo_canonical_url), noIndex: asBool(row.seo_no_index) },
  };
}
function mapCareer(row: AnyRow | null) {
  if (!row) return null;
  return {
    ...row,
    title: asStr(row.title) ?? '',
    slug: asStr(row.slug) ?? '',
    summary: asStr(row.summary),
    department: asStr(row.department),
    location: asStr(row.location),
    employmentType: asStr(row.employment_type),
    workModel: asStr(row.work_model),
    isOpen: Boolean(row.is_open),
    responsibilitiesMarkdown:
      asStr(row.responsibilities_markdown) ?? asStr(row.responsibilitiesMarkdown),
    requirementsMarkdown:
      asStr(row.requirements_markdown) ?? asStr(row.requirementsMarkdown),
    workflowStatus: asStr(row.workflow_status),
    publishedAt: row.published_at ?? undefined,
    updatedAt: row.updated_at ?? undefined,
    bodyMarkdown: asStr(row.body_markdown),
    seo: { title: asStr(row.seo_title), description: asStr(row.seo_description), canonicalUrl: asStr(row.seo_canonical_url), noIndex: asBool(row.seo_no_index) },
  };
}

const pub = (rows: AnyRow[]) => rows.filter(published);
export async function getPublishedTechnologies() { return pub(technologies).map(mapTech); }
export async function getPublishedTechnologyBySlug(slug: string) { return mapTech(bySlug(technologies, slug)); }
export async function getPublishedProducts(limit=20) { return pub(products).slice(0, limit).map(mapProduct); }
export async function getPublishedProductBySlug(slug: string) { return mapProduct(bySlug(products, slug)); }
export async function getPublishedResearch(limit=20, area?: string) { return pub(research).filter((r) => !area || r.research_area === area).slice(0, limit).map(mapResearch); }
export async function getPublishedResearchBySlug(slug: string) { return mapResearch(bySlug(research, slug)); }
export async function getPublishedArticles(limit=20) { return pub(articles).slice(0, limit).map(mapArticle).filter(Boolean); }
export async function getPublishedArticleBySlug(slug: string) { return mapArticle(bySlug(articles, slug)); }
export async function getPublishedNews(limit=20) { return pub(news).slice(0, limit).map(mapNews); }
export async function getPublishedNewsBySlug(slug: string) { return mapNews(bySlug(news, slug)); }
export async function getPublishedCareers(limit=20) { return pub(careers).filter((c) => c.is_open !== false).slice(0, limit).map(mapCareer); }
export async function getPublishedCareerBySlug(slug: string) { return mapCareer(bySlug(careers, slug)); }

export async function searchPublishedContent(query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return { pages: [], products: [], technologies: [], research: [], articles: [], news: [], careers: [] };
  const has = (...vals: unknown[]) => vals.some((v) => String(v ?? '').toLowerCase().includes(q));
  return {
    pages: pub(pages).filter((p) => has(p.title,p.excerpt,p.hero_headline)).slice(0,5),
    products: pub(products).filter((p) => has(p.name,p.category,p.introduction)).slice(0,5),
    technologies: pub(technologies).filter((p) => has(p.name,p.summary)).slice(0,5),
    research: pub(research).filter((p) => has(p.title,p.abstract,p.summary)).slice(0,5),
    articles: pub(articles).filter((p) => has(p.title,p.excerpt)).slice(0,5),
    news: pub(news).filter((p) => has(p.title,p.excerpt,p.summary)).slice(0,5),
    careers: pub(careers).filter((p) => has(p.title,p.summary,p.department)).slice(0,5),
  };
}
