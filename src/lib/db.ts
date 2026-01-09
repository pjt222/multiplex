import { promises as fs } from 'fs';
import path from 'path';
import type { SavedMessage, EncodingMode } from './types';

const DATA_DIR = path.join(process.cwd(), 'data');
const MESSAGES_FILE = path.join(DATA_DIR, 'messages.json');

// Simple ID generation (8 chars, URL-safe)
function generateId(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
  let id = '';
  for (let i = 0; i < 8; i++) {
    id += chars[Math.floor(Math.random() * chars.length)];
  }
  return id;
}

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
  } catch {
    return [];
  }
}

async function writeMessages(messages: SavedMessage[]): Promise<void> {
  await ensureDataDir();
  await fs.writeFile(MESSAGES_FILE, JSON.stringify(messages, null, 2));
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

  const id = generateId();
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

/**
 * Get recent messages (for admin/debug purposes).
 */
export async function getRecentMessages(limit = 20): Promise<SavedMessage[]> {
  const messages = await readMessages();
  return messages.slice(0, limit);
}

/**
 * Delete a message by ID.
 */
export async function deleteMessage(id: string): Promise<boolean> {
  const messages = await readMessages();
  const index = messages.findIndex(m => m.id === id);

  if (index === -1) {
    return false;
  }

  messages.splice(index, 1);
  await writeMessages(messages);
  return true;
}
