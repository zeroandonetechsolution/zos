import { NextResponse } from 'next/server';

export function GET(): NextResponse {
  const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  const robots = `# ZERO & ONE Corporate Platform — robots.txt
User-agent: *
Allow: /

# Disallow admin routes from indexing
Disallow: /zos
Disallow: /control-room
Disallow: /api/

Sitemap: ${BASE_URL}/sitemap.xml`;

  return new NextResponse(robots, {
    headers: { 'Content-Type': 'text/plain' },
  });
}
