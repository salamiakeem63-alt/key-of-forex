const OWNER_PIN_CONFIG = {
  salt: 'SBPO8Lx6kvbZEGPvFlI5Cg==',
  digestCheck: 'BOgPpKL0d2kmQ2YEFS5W+gqjTCBNl1DAs6hwun2pCzs=',
};

const STORAGE_DIGEST_KEY = 'kfa_owner_digest';

function decodeBase64(b64: string): Uint8Array<ArrayBuffer> {
  const bin = atob(b64);
  const bytes = new Uint8Array(new ArrayBuffer(bin.length));
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  return bytes;
}

function toBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export async function verifyOwnerPin(
  pin: string
): Promise<{ valid: boolean; digest: string | null }> {
  if (!/^\d{4}$/.test(pin)) {
    return { valid: false, digest: null };
  }

  try {
    const keyMaterial = await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(pin),
      'PBKDF2',
      false,
      ['deriveBits']
    );

    const bits = await crypto.subtle.deriveBits(
      {
        name: 'PBKDF2',
        salt: decodeBase64(OWNER_PIN_CONFIG.salt),
        iterations: 150000,
        hash: 'SHA-256',
      },
      keyMaterial,
      256
    );

    const digest = toBase64(new Uint8Array(bits));
    const checkHashBuffer = await crypto.subtle.digest(
      'SHA-256',
      new TextEncoder().encode(digest)
    );
    const checkHash = toBase64(new Uint8Array(checkHashBuffer));

    if (checkHash === OWNER_PIN_CONFIG.digestCheck) {
      return { valid: true, digest };
    }
    return { valid: false, digest: null };
  } catch {
    return { valid: false, digest: null };
  }
}

export function getStoredOwnerDigest(): string | null {
  try {
    const val = sessionStorage.getItem(STORAGE_DIGEST_KEY);
    return val && val.length === 44 ? val : null;
  } catch {
    return null;
  }
}

export function storeOwnerDigest(digest: string): void {
  try {
    sessionStorage.setItem(STORAGE_DIGEST_KEY, digest);
  } catch {
    // Ignore storage restrictions
  }
}

export function clearStoredOwnerDigest(): void {
  try {
    sessionStorage.removeItem(STORAGE_DIGEST_KEY);
  } catch {
    // Ignore storage restrictions
  }
}
