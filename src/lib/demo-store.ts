import { randomUUID, timingSafeEqual } from "node:crypto";
import { mkdir, readFile, readdir, rename, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import type { Demo } from "./demos";

const root = resolve(process.env.DEMO_STORE_DIR || ".demo-store");
const validSlug = /^submitted-[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
type Entry = { demo: Demo; published: boolean; publisher?: string };

function matchesSecret(token: unknown, secret?: string) {
  if (!secret || typeof token !== "string") return false;
  const actual = Buffer.from(token);
  const expected = Buffer.from(secret);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export function isDemoAdmin(token: unknown) {
  return matchesSecret(token, process.env.DEMO_ADMIN_TOKEN);
}

const localCredential = resolve(".demo-store", "claude-publisher.json");

export async function connectLocalPublisher(username: unknown, password: unknown) {
  const name = process.env.DEMO_LOCAL_PUBLISHER_NAME;
  if (!name || username !== name || !matchesSecret(password, process.env.DEMO_LOCAL_PUBLISHER_PASSWORD)) return false;
  await mkdir(resolve(".demo-store"), { recursive: true });
  const token = Buffer.from(randomUUID() + randomUUID()).toString("base64url");
  const temporary = localCredential + "." + randomUUID();
  await writeFile(temporary, JSON.stringify({ name, token }), { mode: 0o600 });
  await rename(temporary, localCredential);
  return true;
}

export async function localPublisher(token: unknown): Promise<string | undefined> {
  if (process.env.DEMO_LOCAL_CONNECTION !== "1" || !token) return undefined;
  try {
    const data = JSON.parse(await readFile(localCredential, "utf8"));
    return data.name === process.env.DEMO_LOCAL_PUBLISHER_NAME && matchesSecret(token, data.token) ? data.name : undefined;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return undefined;
    throw error;
  }
}

export function videoPath(slug: string) {
  if (!validSlug.test(slug)) throw new Error("Invalid demo ID");
  return join(root, slug, "video.mp4");
}

export async function readEntry(slug: string): Promise<Entry | null> {
  if (!validSlug.test(slug)) return null;
  try {
    return JSON.parse(await readFile(join(root, slug, "demo.json"), "utf8")) as Entry;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}

export async function listEntries(published: boolean) {
  const dirs = await readdir(root).catch((error: NodeJS.ErrnoException) => {
    if (error.code === "ENOENT") return [];
    throw error;
  });
  const entries = await Promise.all(dirs.map(readEntry));
  return entries.flatMap((entry) => entry?.published === published ? [entry.demo] : []);
}

async function save(entry: Entry) {
  const dir = join(root, entry.demo.slug);
  const temp = join(dir, randomUUID() + ".tmp");
  await writeFile(temp, JSON.stringify(entry));
  await rename(temp, join(dir, "demo.json"));
}

export async function submitDemo(demo: Demo, video?: Buffer, publisher?: string) {
  await mkdir(join(root, demo.slug), { recursive: true });
  if (video) await writeFile(videoPath(demo.slug), video);
  await save({ demo, published: Boolean(publisher), publisher });
}

export async function publishDemo(slug: string) {
  const entry = await readEntry(slug);
  if (!entry) return false;
  if (!entry.published) await save({ ...entry, published: true });
  return true;
}
