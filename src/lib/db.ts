import { promises as fs } from 'fs';
import path from 'path';
import { nanoid } from 'nanoid';
import type { SavedMessage, EncodingMode } from './types';

const DATA_DIR = path.join(process.cwd(), 'data');
const MESSAGES_FILE = path.join(DATA_DIR, 'messages.json');

async function ensureDataDir(): Promise<void> {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
  } catch {
    // Directory exists
  }
}

async function readMessages(): Promise<SavedMessage[]> {
  try {
    const data = await fs.readFile(MESSAGES_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (error: unknown) {
    // File doesn't exist yet — safe to return empty array
    if (error instanceof Error && 'code' in error && (error as NodeJS.ErrnoException).code === 'ENOENT') {
      return [];
    }
    // Any other error (corrupted JSON, permission denied, disk failure) must not be swallowed
    console.error('Failed to read messages file:', error);
    throw error;
  }
}

async function writeMessages(messages: SavedMessage[]): Promise<void> {
  await ensureDataDir();
  // Atomic write: write to temp file then rename to prevent data loss on crash
  const tmpFile = MESSAGES_FILE + '.tmp';
  await fs.writeFile(tmpFile, JSON.stringify(messages, null, 2));
  await fs.rename(tmpFile, MESSAGES_FILE);
}

/**
 * Save a new message and return its ID.
 */
export async function saveMessage(
  text: string,
  mode: EncodingMode,
  secret?: string
): Promise<string> {
  const messages = await readMessages();

  // Check for duplicate (same text + mode + secret)
  const existing = messages.find(
    m => m.text === text && m.mode === mode && m.secret === secret
  );
  if (existing) {
    return existing.id;
  }

  const id = nanoid(8);
  const message: SavedMessage = {
    id,
    text,
    mode,
    secret,
    createdAt: new Date().toISOString(),
  };

  messages.unshift(message); // Add to beginning

  // Keep only last 1000 messages
  if (messages.length > 1000) {
    messages.pop();
  }

  await writeMessages(messages);
  return id;
}

/**
 * Get a message by ID.
 */
export async function getMessage(id: string): Promise<SavedMessage | null> {
  const messages = await readMessages();
  return messages.find(m => m.id === id) || null;
}

