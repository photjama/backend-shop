// src/common/utils/file.utils.ts
import { promises as fs } from 'fs';
import * as path from 'path';

const UPLOAD_ROOT = path.resolve(process.env.UPLOAD_DEST || './uploads');

export async function safeUnlinkByRelativePath(relativePath: string) {
  if (!relativePath) return;

  const cleanPath = relativePath.replace(/^\/+/, '');
  const absolutePath = path.resolve(cleanPath);

  if (!absolutePath.startsWith(UPLOAD_ROOT)) {
    throw new Error('Invalid file path');
  }

  try {
    await fs.unlink(absolutePath);
  } catch (err: unknown) {
    // ✅ type guard
    if (
      err instanceof Error &&
      'code' in err &&
      (err as NodeJS.ErrnoException).code !== 'ENOENT'
    ) {
      throw err;
    }
  }
}
