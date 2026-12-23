export type StorageEntry = { name: string; id?: string | null; metadata?: unknown };
export interface Bucket {
  list(path: string, options: { limit: number; offset: number; sortBy: { column: string; order: string } }): PromiseLike<{ data: StorageEntry[] | null; error: unknown }>;
  remove(paths: string[]): PromiseLike<{ error: unknown }>;
}

// List before removing: deleting while paging can skip later objects.
export async function collectFiles(bucket: Bucket, prefix: string): Promise<string[]> {
  const files: string[] = [];
  for (let offset = 0; ; offset += 100) {
    const { data, error } = await bucket.list(prefix, { limit: 100, offset, sortBy: { column: 'name', order: 'asc' } });
    if (error || !data) throw new Error('STORAGE_LIST_FAILED');
    for (const entry of data) {
      if (!entry.name || entry.name.includes('/') || entry.name === '.' || entry.name === '..') throw new Error('STORAGE_PATH_INVALID');
      const path = `${prefix}/${entry.name}`;
      if (entry.id == null && entry.metadata == null) files.push(...await collectFiles(bucket, path));
      else files.push(path);
    }
    if (data.length < 100) return files;
  }
}

export async function clearPrefix(bucket: Bucket, prefix: string) {
  const paths = await collectFiles(bucket, prefix);
  for (let i = 0; i < paths.length; i += 100) {
    const { error } = await bucket.remove(paths.slice(i, i + 100));
    if (error) throw new Error('STORAGE_REMOVE_FAILED');
  }
  if ((await collectFiles(bucket, prefix)).length) throw new Error('STORAGE_RESIDUAL');
}

export async function protectedHash(identifier: string, secret: string) {
  const bytes = new TextEncoder().encode(identifier + secret);
  return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)), (b) => b.toString(16).padStart(2, '0')).join('');
}

export function evidencePath(value: string, serviceUrl: string): string {
  if (value.startsWith('https://')) {
    const url = new URL(value);
    if (url.origin !== new URL(serviceUrl).origin) throw new Error('EVIDENCE_ORIGIN_INVALID');
    const match = url.pathname.match(/^\/storage\/v1\/object\/(?:public|sign|authenticated)\/report-evidence\/(.+)$/);
    if (!match) throw new Error('EVIDENCE_PATH_INVALID');
    value = decodeURIComponent(match[1]);
  } else value = value.replace(/^report-evidence\//, '');
  if (!value || value.startsWith('/') || value.split('/').some((part) => !part || part === '.' || part === '..')) throw new Error('EVIDENCE_PATH_INVALID');
  return value;
}

export type DeletionSteps = {
  storage(): Promise<void>;
  sql(): Promise<void>;
  auth(): Promise<void>;
  finish(): Promise<void>;
  fail(): Promise<void>;
};
export async function runDeletion(stage: number, steps: DeletionSteps) {
  try {
    if (stage < 1) await steps.storage();
    if (stage < 2) await steps.sql();
    await steps.auth();
    await steps.finish();
  } catch (error) {
    await steps.fail();
    throw error;
  }
}