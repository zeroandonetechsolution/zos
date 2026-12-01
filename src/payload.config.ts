import { postgresAdapter } from '@payloadcms/db-postgres';
import { lexicalEditor } from '@payloadcms/richtext-lexical';
import { s3Storage } from '@payloadcms/storage-s3';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildConfig } from 'payload';
import sharp from 'sharp';

import { Users } from './collections/Users';
import { Media } from './collections/Media';
import { Categories } from './collections/Categories';
import { Tags } from './collections/Tags';
import { Pages } from './collections/Pages';
import { Products } from './collections/Products';
import { Technologies } from './collections/Technologies';
import { Research } from './collections/Research';
import { Articles } from './collections/Articles';
import { News } from './collections/News';
import { Careers } from './collections/Careers';
import { Enquiries } from './collections/Enquiries';
import { Navigation } from './collections/Navigation';
import { SiteSettings } from './collections/SiteSettings';
import { AuditLogs } from './collections/AuditLogs';

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);

const plugins = [];

if (process.env.STORAGE_DRIVER === 's3' && process.env.S3_BUCKET) {
  plugins.push(
    s3Storage({
      collections: {
        media: true,
      },
      bucket: process.env.S3_BUCKET,
      config: {
        credentials: {
          accessKeyId: process.env.S3_ACCESS_KEY || '',
          secretAccessKey: process.env.S3_SECRET_KEY || '',
        },
        region: process.env.S3_REGION || 'us-east-1',
        endpoint: process.env.S3_ENDPOINT,
        forcePathStyle: process.env.S3_FORCE_PATH_STYLE !== 'false',
      },
    }),
  );
}

export default buildConfig({
  admin: {
    user: Users.slug,
    meta: {
      titleSuffix: ' — ZERO & ONE CMS Studio',
    },
  },
  routes: {
    admin: '/cms-studio',
    api: '/api/cms',
    graphQL: '/api/graphql',
  },
  collections: [
    Users,
    Pages,
    Products,
    Technologies,
    Research,
    Articles,
    News,
    Careers,
    Categories,
    Tags,
    Media,
    Enquiries,
    Navigation,
    SiteSettings,
    AuditLogs,
  ],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || 'zero-and-one-dev-secret-replace-before-prod',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    pool: {
      connectionString:
        process.env.DATABASE_URI ||
        'postgresql://zeroone:zeroone_dev_password@127.0.0.1:5432/zeroone_platform',
    },
    migrationDir: path.resolve(dirname, 'migrations'),
  }),
  sharp,
  plugins,
});
