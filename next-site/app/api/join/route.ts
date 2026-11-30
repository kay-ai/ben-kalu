/* Volunteer sign-ups: the Next.js replacement for feedbacks.php.
   Same fields and rules. Records go to storage/submissions.json and photos to storage/uploads/,
   outside public/, so nobody can open them from the web. Set JOIN_STORAGE_DIR to keep them elsewhere. */
import { randomInt } from 'node:crypto';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const STORAGE = process.env.JOIN_STORAGE_DIR || path.join(process.cwd(), 'storage');
const DATA_FILE = path.join(STORAGE, 'submissions.json');
const UPLOADS = path.join(STORAGE, 'uploads');
const MAX_PHOTO = 20 * 1024 * 1024;
const EXTS = ['jpg', 'jpeg', 'png', 'gif', 'webp'];
const FIELDS = ['fullname', 'email', 'phone', 'whatsapp', 'reaching_as', 'state', 'lga', 'ward', 'polling_unit', 'message'] as const;

const reply = (status: 'success' | 'error', message: string, code = 200) => Response.json({ status, message }, { status: code });

// one write at a time, so two sign-ups arriving together never overwrite each other
let queue: Promise<unknown> = Promise.resolve();
function serial<T>(job: () => Promise<T>): Promise<T> {
  const run = queue.then(job, job);
  queue = run.catch(() => undefined);
  return run;
}

export async function POST(req: Request) {
  let form: FormData;
  try { form = await req.formData(); } catch { return reply('error', 'Please fill out all required fields.', 400); }

  const get = (k: string) => String(form.get(k) ?? '').trim().slice(0, 4000);
  const rec = Object.fromEntries(FIELDS.map(k => [k, get(k)])) as Record<(typeof FIELDS)[number], string>;

  if (!rec.fullname || !rec.email || !rec.phone || !rec.message) return reply('error', 'Please fill out all required fields.', 400);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rec.email)) return reply('error', 'Please enter a valid email address.', 400);

  let picturePath = '';
  const pic = form.get('picture');
  if (pic instanceof File && pic.size > 0) {
    if (pic.size > MAX_PHOTO) return reply('error', 'File size exceeds 20MB limit.', 400);
    const ext = (pic.name.split('.').pop() || '').toLowerCase();
    if (!EXTS.includes(ext) || !pic.type.startsWith('image/')) return reply('error', 'Invalid file format. Only images (JPG, PNG, GIF, WEBP) are allowed.', 400);
    try {
      await mkdir(UPLOADS, { recursive: true });
      const name = `${Date.now()}_${randomInt(1000, 10000)}.${ext}`;
      await writeFile(path.join(UPLOADS, name), Buffer.from(await pic.arrayBuffer()));
      picturePath = `uploads/${name}`;
    } catch {
      return reply('error', 'Failed to upload supporting image.', 500);
    }
  }

  try {
    await serial(async () => {
      await mkdir(STORAGE, { recursive: true });
      let all: unknown[] = [];
      try {
        const parsed = JSON.parse(await readFile(DATA_FILE, 'utf8'));
        if (Array.isArray(parsed)) all = parsed;
      } catch { /* first sign-up, or an empty file */ }
      all.push({ id: Date.now(), ...rec, picture_path: picturePath, submitted_at: new Date().toISOString() });
      const tmp = `${DATA_FILE}.tmp`;
      await writeFile(tmp, JSON.stringify(all));
      await rename(tmp, DATA_FILE);
    });
  } catch {
    return reply('error', 'Could not update record storage file.', 500);
  }
  return reply('success', 'Thank you! Your feedback has been received.');
}
