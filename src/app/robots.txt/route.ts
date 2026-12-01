import { NextResponse } from 'next/server';

export function GET(): NextResponse {
  const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  const robots = `# ZERO & ONE Corporate Platform — robots.txt
User-agent: *
Allow: /

# Disallow admin and CMS routes from indexing
Disallow: /cms-studio/
Disallow: /api/

Sitemap: ${BASE_URL}/sitemap.xml`;

  return new NextResponse(robots, {
    headers: { 'Content-Type': 'text/plain' },
  });
}
