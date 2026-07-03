/** Versioned, typed localStorage wrapper. Fails gracefully (private mode, quota). */

const PREFIX = "clav:";

export function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (raw == null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function save<T>(key: string, value: T): void {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    /* storage unavailable — game still works for the session */
  }
}

export function remove(key: string): void {
  try {
    localStorage.removeItem(PREFIX + key);
  } catch {
    /* noop */
  }
}

/** Dump every clav key — used by the Settings "export progress" button. */
export function exportAll(): string {
  const out: Record<string, unknown> = {};
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(PREFIX)) {
        out[k.slice(PREFIX.length)] = JSON.parse(
          localStorage.getItem(k) as string
        );
      }
    }
  } catch {
    /* noop */
  }
  return JSON.stringify(out, null, 2);
}

export function importAll(json: string): boolean {
  try {
    const data = JSON.parse(json) as Record<string, unknown>;
    Object.entries(data).forEach(([k, v]) => save(k, v));
    return true;
  } catch {
    return false;
  }
}
