/* Volunteer sign-ups: the Next.js replacement for feedbacks.php. Same fields and rules.

   On Vercel the records go to the Neon Postgres database connected to the project (DATABASE_URL),
   in a table called `signups`, created on first use. A photo is stored in the same row.
   Without DATABASE_URL (local development) they go to storage/submissions.json and storage/uploads/
   instead, outside public/, so nobody can open them from the web. */
import { randomInt } from 'node:crypto';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { neon } from '@neondatabase/serverless';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Vercel refuses request bodies over 4.5 MB; the form shrinks large photos before sending.
const MAX_PHOTO = 4 * 1024 * 1024;
const EXTS = ['jpg', 'jpeg', 'png', 'gif', 'webp'];
const FIELDS = ['fullname', 'email', 'phone', 'whatsapp', 'reaching_as', 'state', 'lga', 'ward', 'polling_unit', 'message'] as const;
type Rec = Record<(typeof FIELDS)[number], string>;
type Photo = { bytes: Buffer; type: string; ext: string } | null;

const reply = (status: 'success' | 'error', message: string, code = 200) => Response.json({ status, message }, { status: code });

/* ---------- database ---------- */
const sql = process.env.DATABASE_URL ? neon(process.env.DATABASE_URL) : null;
let ready: Promise<unknown> | null = null;
function ensureTable() {
  if (!sql) return Promise.resolve();
  ready ??= sql`
    CREATE TABLE IF NOT EXISTS signups (
      id            bigserial PRIMARY KEY,
      submitted_at  timestamptz NOT NULL DEFAULT now(),
      fullname      text NOT NULL,
      email         text NOT NULL,
      phone         text NOT NULL,
      whatsapp      text,
      reaching_as   text,
      state         text,
      lga           text,
      ward          text,
      polling_unit  text,
      message       text NOT NULL,
      photo         bytea,
      photo_type    text
    )`.catch((e) => { ready = null; throw e; });
  return ready;
}
async function saveToDb(rec: Rec, photo: Photo) {
  await ensureTable();
  await sql!`
    INSERT INTO signups (fullname, email, phone, whatsapp, reaching_as, state, lga, ward, polling_unit, message, photo, photo_type)
    VALUES (${rec.fullname}, ${rec.email}, ${rec.phone}, ${rec.whatsapp}, ${rec.reaching_as}, ${rec.state}, ${rec.lga},
            ${rec.ward}, ${rec.polling_unit}, ${rec.message},
            decode(${photo ? photo.bytes.toString('hex') : null}, 'hex'), ${photo?.type ?? null})`;
}

/* ---------- local files (development only) ---------- */
const STORAGE = process.env.JOIN_STORAGE_DIR || path.join(process.cwd(), 'storage');
let queue: Promise<unknown> = Promise.resolve();
async function saveToFile(rec: Rec, photo: Photo) {
  const job = async () => {
    let picture_path = '';
    if (photo) {
      await mkdir(path.join(STORAGE, 'uploads'), { recursive: true });
      const name = `${Date.now()}_${randomInt(1000, 10000)}.${photo.ext}`;
      await writeFile(path.join(STORAGE, 'uploads', name), photo.bytes);
      picture_path = `uploads/${name}`;
    }
    const file = path.join(STORAGE, 'submissions.json');
    let all: unknown[] = [];
    try { const p = JSON.parse(await readFile(file, 'utf8')); if (Array.isArray(p)) all = p; } catch { /* first sign-up */ }
    all.push({ id: Date.now(), ...rec, picture_path, submitted_at: new Date().toISOString() });
    await writeFile(`${file}.tmp`, JSON.stringify(all));
    await rename(`${file}.tmp`, file);
  };
  const run = queue.then(job, job);
  queue = run.catch(() => undefined);
  return run;
}

export async function POST(req: Request) {
  let form: FormData;
  try { form = await req.formData(); } catch { return reply('error', 'Please fill out all required fields.', 400); }

  const get = (k: string) => String(form.get(k) ?? '').trim().slice(0, 4000);
  const rec = Object.fromEntries(FIELDS.map(k => [k, get(k)])) as Rec;

  if (!rec.fullname || !rec.email || !rec.phone || !rec.message) return reply('error', 'Please fill out all required fields.', 400);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rec.email)) return reply('error', 'Please enter a valid email address.', 400);

  let photo: Photo = null;
  const pic = form.get('picture');
  if (pic instanceof File && pic.size > 0) {
    if (pic.size > MAX_PHOTO) return reply('error', 'That photo is too large. Please choose one under 4 MB.', 400);
    const ext = (pic.name.split('.').pop() || '').toLowerCase();
    if (!EXTS.includes(ext) || !pic.type.startsWith('image/')) return reply('error', 'Invalid file format. Only images (JPG, PNG, GIF, WEBP) are allowed.', 400);
    photo = { bytes: Buffer.from(await pic.arrayBuffer()), type: pic.type, ext };
  }

  try {
    if (sql) await saveToDb(rec, photo);
    else await saveToFile(rec, photo);
  } catch (e) {
    console.error('join: could not save sign-up', e instanceof Error ? e.message : e);
    return reply('error', 'We could not save your details just now. Please try again in a moment.', 500);
  }
  return reply('success', 'Thank you! Your details have been received.');
}
