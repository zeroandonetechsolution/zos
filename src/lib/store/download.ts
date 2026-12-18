import fs from 'node:fs';
import path from 'node:path';
import { Readable } from 'node:stream';
import { GetObjectCommand, S3Client } from '@aws-sdk/client-s3';
import type { StoreEntitlement } from './listings';

export class StoreDownloadError extends Error {
  code: string;
  status: number;

  constructor(code: string, message: string, status = 404) {
    super(message);
    this.name = 'StoreDownloadError';
    this.code = code;
    this.status = status;
  }
}

export interface StoreDownloadResource {
  stream: ReadableStream<Uint8Array>;
  contentType: string;
  filename: string;
  contentLength?: number;
}

export function sanitizeDownloadFilename(input: string | null | undefined, fallback: string): string {
  const source = (input || fallback || 'download.bin')
    .replace(/[\r\n"\\/]/g, '_')
    .replace(/[^\x20-\x7E]/g, '_')
    .trim();
  return source.slice(0, 180) || 'download.bin';
}

export function contentDispositionFor(filename: string): string {
  const safe = sanitizeDownloadFilename(filename, 'download.bin');
  return `attachment; filename="${safe}"`;
}

function localBaseDir(): string {
  const configured = process.env.STORE_LOCAL_DOWNLOAD_DIR?.trim();
  return path.resolve(configured || path.join(process.cwd(), 'private', 'downloads'));
}

function resolveLocalFile(relativeKey: string): string {
  const base = localBaseDir();
  const relative = relativeKey.replace(/^[/\\]+/, '');
  const resolved = path.resolve(base, relative);
  if (resolved === base || !resolved.startsWith(base + path.sep)) {
    throw new StoreDownloadError('DOWNLOAD_UNAVAILABLE', 'The release file is not available.', 404);
  }
  return resolved;
}

async function openLocalDownload(
  key: string,
  entitlement: StoreEntitlement,
): Promise<StoreDownloadResource> {
  const relative = key.startsWith('local:') ? key.slice('local:'.length) : key;
  const absolute = resolveLocalFile(relative);
  let stat: fs.Stats;
  try {
    stat = await fs.promises.stat(absolute);
  } catch {
    throw new StoreDownloadError('DOWNLOAD_NOT_FOUND', 'The release file is not available yet.', 404);
  }
  if (!stat.isFile()) {
    throw new StoreDownloadError('DOWNLOAD_NOT_FOUND', 'The release file is not available yet.', 404);
  }
  const fallbackName = path.basename(absolute);
  return {
    stream: Readable.toWeb(fs.createReadStream(absolute)) as ReadableStream<Uint8Array>,
    contentType: entitlement.downloadMime || 'application/octet-stream',
    filename: sanitizeDownloadFilename(entitlement.downloadFilename, fallbackName),
    contentLength: stat.size,
  };
}

async function openS3Download(
  key: string,
  entitlement: StoreEntitlement,
): Promise<StoreDownloadResource> {
  const bucket = process.env.S3_BUCKET?.trim();
  const region = process.env.S3_REGION?.trim() || 'us-east-1';
  const endpoint = process.env.S3_ENDPOINT?.trim() || undefined;
  const accessKeyId = process.env.S3_ACCESS_KEY?.trim();
  const secretAccessKey = process.env.S3_SECRET_KEY?.trim();
  if (!bucket) {
    throw new StoreDownloadError(
      'DOWNLOAD_NOT_CONFIGURED',
      'Protected download storage is not configured.',
      503,
    );
  }

  const client = new S3Client({
    region,
    endpoint,
    forcePathStyle: process.env.S3_FORCE_PATH_STYLE === 'true',
    credentials:
      accessKeyId && secretAccessKey
        ? { accessKeyId, secretAccessKey }
        : undefined,
  });

  try {
    const output = await client.send(
      new GetObjectCommand({ Bucket: bucket, Key: key }),
    );
    const body = output.Body as
      | (Readable & { transformToWebStream?: () => ReadableStream<Uint8Array> })
      | undefined;
    if (!body) {
      throw new StoreDownloadError('DOWNLOAD_NOT_FOUND', 'The release file is not available yet.', 404);
    }
    const stream =
      typeof body.transformToWebStream === 'function'
        ? body.transformToWebStream()
        : (Readable.toWeb(body) as ReadableStream<Uint8Array>);
    const fallbackName = key.split('/').pop() || 'download.bin';
    return {
      stream,
      contentType:
        entitlement.downloadMime || output.ContentType || 'application/octet-stream',
      filename: sanitizeDownloadFilename(entitlement.downloadFilename, fallbackName),
      contentLength:
        output.ContentLength != null ? Number(output.ContentLength) : undefined,
    };
  } catch (err) {
    if (err instanceof StoreDownloadError) throw err;
    const name = (err as { name?: string } | null)?.name;
    if (name === 'NoSuchKey' || name === 'NotFound') {
      throw new StoreDownloadError('DOWNLOAD_NOT_FOUND', 'The release file is not available yet.', 404);
    }
    throw new StoreDownloadError(
      'DOWNLOAD_UNAVAILABLE',
      'The release file could not be retrieved. Please try again later.',
      502,
    );
  }
}

export async function openProtectedDownload(
  entitlement: StoreEntitlement,
): Promise<StoreDownloadResource> {
  const key = entitlement.downloadStorageKey?.trim();
  if (!key) {
    throw new StoreDownloadError(
      'DOWNLOAD_NOT_READY',
      'The release file has not been published for this product yet.',
      409,
    );
  }

  const explicitLocal = key.startsWith('local:');
  const useS3 = !explicitLocal && process.env.STORAGE_DRIVER?.toLowerCase() === 's3';
  if (useS3) {
    return openS3Download(key, entitlement);
  }
  return openLocalDownload(key, entitlement);
}
