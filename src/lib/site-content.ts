// Static public website content access layer (CMS eliminated).
import {
  getSiteSettings as _getSiteSettings,
  getNavigationByLocation as _getNavigationByLocation,
  getPublishedPageByPath as _getPublishedPageByPath,
  getPublishedPagesForSitemap as _getPublishedPagesForSitemap,
  getPublishedTechnologies as _getPublishedTechnologies,
  getPublishedTechnologyBySlug as _getPublishedTechnologyBySlug,
  getPublishedProducts as _getPublishedProducts,
  getPublishedProductBySlug as _getPublishedProductBySlug,
  getPublishedResearch as _getPublishedResearch,
  getPublishedResearchBySlug as _getPublishedResearchBySlug,
  getPublishedArticles as _getPublishedArticles,
  getPublishedArticleBySlug as _getPublishedArticleBySlug,
  getPublishedNews as _getPublishedNews,
  getPublishedNewsBySlug as _getPublishedNewsBySlug,
  getPublishedCareers as _getPublishedCareers,
  getPublishedCareerBySlug as _getPublishedCareerBySlug,
  searchPublishedContent as _searchPublishedContent,
} from './zos/content';

export interface SiteSettingsDTO {
  companyName: string; legalName: string; slogan: string; heroHeadline: string; heroSupportingText: string; closingHeadline: string;
  contactEmail?: string;
  contactPhone?: string;
  proposedLegalName?: string;
  pressEmail?: string; careersEmail?: string; headquartersLabel?: string;
  socialLinks: Array<{ platform: string; url: string; label?: string }>;
  analyticsUmamiId?: string;
  seoDefaults?: { defaultTitle?: string; titleSuffix?: string; defaultDescription?: string };
}
export interface NavigationItemDTO {
  label: string; href: string; description?: string; isExternal?: boolean;
  children?: Array<{ label: string; href: string; description?: string; isExternal?: boolean }>;
}

export const getSiteSettings = _getSiteSettings;
export const getNavigationByLocation = _getNavigationByLocation;
export const getPublishedPageByPath = _getPublishedPageByPath;
export const getPublishedPagesForSitemap = _getPublishedPagesForSitemap;
export const getPublishedTechnologies = _getPublishedTechnologies;
export const getPublishedTechnologyBySlug = _getPublishedTechnologyBySlug;
export const getPublishedProducts = _getPublishedProducts;
export const getPublishedProductBySlug = _getPublishedProductBySlug;
export const getPublishedResearch = _getPublishedResearch;
export const getPublishedResearchBySlug = _getPublishedResearchBySlug;
export const getPublishedArticles = _getPublishedArticles;
export const getPublishedArticleBySlug = _getPublishedArticleBySlug;
export const getPublishedNews = _getPublishedNews;
export const getPublishedNewsBySlug = _getPublishedNewsBySlug;
export const getPublishedCareers = _getPublishedCareers;
export const getPublishedCareerBySlug = _getPublishedCareerBySlug;
export const searchPublishedContent = _searchPublishedContent;
