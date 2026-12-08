export type ReasoningEffort = 'none' | 'low' | 'medium';

export interface ByokConfig {
  provider: 'openrouter';
  apiKey: string;
  model: string;
  systemPrompt?: string;
  fewShotExamples?: string;
  reasoningEffort?: ReasoningEffort;
}

interface StoredByokRecord {
  provider: 'openrouter';
  model: string;
  encoding: 'aes-gcm' | 'obf-v1';
  iv?: number[];
  ciphertext: number[];
  systemPrompt?: string;
  fewShotExamples?: string;
  reasoningEffort?: ReasoningEffort;
}

const DB_NAME = 'slbbc_teacher_settings_v1';
const STORE_NAME = 'kv';
const CONFIG_KEY = 'openrouter_byok';
const CRYPTO_KEY_ID = 'openrouter_aes_key';
export const DEFAULT_OPENROUTER_MODEL = 'tencent/hy4-flash';
const OBF_SALT = [0x53, 0x4c, 0x42, 0x42, 0x43, 0x32, 0x30, 0x32, 0x36];

function openSettingsDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Failed to open IndexedDB'));
  });
}

function idbGet<T>(db: IDBDatabase, key: string): Promise<T | undefined> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const req = tx.objectStore(STORE_NAME).get(key);
    req.onsuccess = () => resolve(req.result as T | undefined);
    req.onerror = () => reject(req.error ?? new Error('IndexedDB get failed'));
  });
}

function idbPut(db: IDBDatabase, key: string, value: unknown): Promise<void> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(value, key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('IndexedDB put failed'));
  });
}

function idbDelete(db: IDBDatabase, key: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('IndexedDB delete failed'));
  });
}

export function obfuscateSecret(plain: string): number[] {
  const bytes = new TextEncoder().encode(plain);
  return Array.from(bytes, (b, i) => (b ^ OBF_SALT[i % OBF_SALT.length] ^ ((i * 31) & 0xff)) & 0xff);
}

export function deobfuscateSecret(obf: number[]): string {
  const bytes = Uint8Array.from(obf, (b, i) => (b ^ OBF_SALT[i % OBF_SALT.length] ^ ((i * 31) & 0xff)) & 0xff);
  return new TextDecoder().decode(bytes);
}

async function getOrCreateAesKey(db: IDBDatabase): Promise<CryptoKey | null> {
  if (typeof crypto === 'undefined' || !crypto.subtle) return null;
  try {
    const existing = await idbGet<CryptoKey>(db, CRYPTO_KEY_ID);
    if (existing) return existing;
    const generated = await crypto.subtle.generateKey(
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt'],
    );
    await idbPut(db, CRYPTO_KEY_ID, generated);
    return generated;
  } catch {
    return null;
  }
}

export async function saveByokConfig(config: ByokConfig): Promise<void> {
  try {
    const db = await openSettingsDb();
    const cleanKey = config.apiKey.trim();
    const cleanModel = config.model.trim() || DEFAULT_OPENROUTER_MODEL;
    const cleanSystemPrompt = config.systemPrompt?.trim() || undefined;
    const cleanFewShot = config.fewShotExamples?.trim() || undefined;
    const reasoningEffort: ReasoningEffort = config.reasoningEffort ?? 'none';
    const aesKey = await getOrCreateAesKey(db);

    let record: StoredByokRecord;
    if (aesKey && typeof crypto !== 'undefined' && crypto.subtle) {
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const encrypted = await crypto.subtle.encrypt(
        { name: 'AES-GCM', iv },
        aesKey,
        new TextEncoder().encode(cleanKey),
      );
      record = {
        provider: 'openrouter',
        model: cleanModel,
        encoding: 'aes-gcm',
        iv: Array.from(iv),
        ciphertext: Array.from(new Uint8Array(encrypted)),
        ...(cleanSystemPrompt ? { systemPrompt: cleanSystemPrompt } : {}),
        ...(cleanFewShot ? { fewShotExamples: cleanFewShot } : {}),
        reasoningEffort,
      };
    } else {
      record = {
        provider: 'openrouter',
        model: cleanModel,
        encoding: 'obf-v1',
        ciphertext: obfuscateSecret(cleanKey),
        ...(cleanSystemPrompt ? { systemPrompt: cleanSystemPrompt } : {}),
        ...(cleanFewShot ? { fewShotExamples: cleanFewShot } : {}),
        reasoningEffort,
      };
    }

    await idbPut(db, CONFIG_KEY, record);
    db.close();
  } catch {
    // Gracefully ignore when IndexedDB is restricted in private browsing.
  }
}

export async function loadByokConfig(): Promise<ByokConfig | null> {
  try {
    const db = await openSettingsDb();
    const raw = await idbGet<StoredByokRecord | Partial<ByokConfig>>(db, CONFIG_KEY);
    if (!raw || raw.provider !== 'openrouter') {
      db.close();
      return null;
    }

    const model = typeof raw.model === 'string' && raw.model.trim() ? raw.model.trim() : DEFAULT_OPENROUTER_MODEL;

    if ('encoding' in raw && Array.isArray(raw.ciphertext)) {
      let apiKey = '';
      if (raw.encoding === 'aes-gcm' && Array.isArray(raw.iv) && typeof crypto !== 'undefined' && crypto.subtle) {
        const aesKey = await idbGet<CryptoKey>(db, CRYPTO_KEY_ID);
        if (aesKey) {
          const decrypted = await crypto.subtle.decrypt(
            { name: 'AES-GCM', iv: new Uint8Array(raw.iv) },
            aesKey,
            new Uint8Array(raw.ciphertext),
          );
          apiKey = new TextDecoder().decode(decrypted).trim();
        }
      } else if (raw.encoding === 'obf-v1') {
        apiKey = deobfuscateSecret(raw.ciphertext).trim();
      }
      db.close();
      return apiKey
        ? {
            provider: 'openrouter',
            apiKey,
            model,
            systemPrompt: 'systemPrompt' in raw ? raw.systemPrompt : undefined,
            fewShotExamples: 'fewShotExamples' in raw ? raw.fewShotExamples : undefined,
            reasoningEffort: 'reasoningEffort' in raw ? raw.reasoningEffort : 'none',
          }
        : null;
    }

    // Legacy plaintext record migration fallback.
    if ('apiKey' in raw && typeof raw.apiKey === 'string' && raw.apiKey.trim()) {
      const apiKey = raw.apiKey.trim();
      db.close();
      return { provider: 'openrouter', apiKey, model };
    }

    db.close();
    return null;
  } catch {
    return null;
  }
}

export async function clearByokConfig(): Promise<void> {
  try {
    const db = await openSettingsDb();
    await idbDelete(db, CONFIG_KEY);
    db.close();
  } catch {
    // Gracefully ignore when IndexedDB is restricted.
  }
}
