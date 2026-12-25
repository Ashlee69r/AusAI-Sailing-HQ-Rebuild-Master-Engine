export const WORKSPACE_PREFIX = 'ausai_hq_';

export const MAX_BACKUP_IMPORT_BYTES = 2 * 1024 * 1024; // 2 MB cap

const ALLOWED_ARRAY_KEYS = new Set<string>([
  'ausai_hq_kanban_tasks',
  'ausai_hq_sailing_fund',
  'ausai_hq_deal_radar_items',
  'ausai_hq_lovable_projects',
  'ausai_hq_ai_news_articles',
  'ausai_hq_market_evidence_custom',
  'ausai_hq_dedup_candidates',
  'ausai_hq_dedup_audit_log',
  'ausai_hq_outreach_log',
]);

const ALLOWED_OBJECT_KEYS = new Set<string>([
  'ausai_hq_today_actions',
  'ausai_hq_seven_day_completed',
  'ausai_hq_storage_completed_rules',
  'ausai_hq_marine_survey_inspections',
  'ausai_hq_solar_calculator_config',
  'ausai_hq_boat_evaluator_config',
  'ausai_hq_financial_simulator_config',
  'ausai_hq_outreach_studio_prefs',
  'ausai_hq_service_proposal_prefs',
  'ausai_hq_creator_ffmpeg_prefs',
  'ausai_hq_creator_episode_statuses',
]);

const ALLOWED_PRIMITIVE_KEYS = new Set<string>([
  'ausai_hq_marine_survey_vessel',
  'ausai_hq_boat_target_aud',
]);

function isPrivateIpv4Tuple(a: number, b: number): boolean {
  if (a === 10 || a === 127 || a === 0) return true;
  if (a === 169 && b === 254) return true;
  if (a === 192 && b === 168) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT 100.64.0.0/10
  if (a >= 224) return true; // Multicast & reserved
  return false;
}

export function isPrivateOrLoopbackHost(hostname: string): boolean {
  const lower = hostname.toLowerCase().replace(/^\[|\]$/g, '').replace(/\.+$/, '');
  if (
    !lower ||
    lower === 'localhost' ||
    lower === '::1' ||
    lower === '::' ||
    lower === '0.0.0.0' ||
    lower.endsWith('.local') ||
    lower.endsWith('.internal') ||
    lower.endsWith('.localhost')
  ) {
    return true;
  }

  // IPv6 unique-local (fc00::/7) and link-local (fe80::/10)
  if (/^(fc|fd)[0-9a-f]{2}:/i.test(lower) || /^fe[89ab][0-9a-f]:/i.test(lower)) {
    return true;
  }

  // IPv4-mapped IPv6 dotted quad (::ffff:127.0.0.1) or hex form (::ffff:7f00:1)
  if (lower.startsWith('::ffff:')) {
    const mapped = lower.slice(7);
    const mappedIpv4 = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(mapped);
    if (mappedIpv4) {
      return isPrivateIpv4Tuple(Number(mappedIpv4[1]), Number(mappedIpv4[2]));
    }
    const mappedHex = /^([0-9a-f]{1,4}):([0-9a-f]{1,4})$/.exec(mapped);
    if (mappedHex) {
      const hi = parseInt(mappedHex[1], 16);
      const a = (hi >> 8) & 0xff;
      const b = hi & 0xff;
      return isPrivateIpv4Tuple(a, b);
    }
    return true;
  }

  const ipv4Match = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(lower);
  if (ipv4Match) {
    return isPrivateIpv4Tuple(Number(ipv4Match[1]), Number(ipv4Match[2]));
  }
  return false;
}

export function safeExternalUrl(rawUrl: string | undefined | null): string {
  if (!rawUrl || typeof rawUrl !== 'string') return '#';
  const trimmed = rawUrl.trim();
  if (trimmed === '#') return '#';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return '#';
    }
    if (parsed.username || parsed.password) {
      return '#';
    }
    if (isPrivateOrLoopbackHost(parsed.hostname)) {
      return '#';
    }
    return parsed.toString();
  } catch {
    return '#';
  }
}

const DANGEROUS_KEYS = new Set<string>(['__proto__', 'constructor', 'prototype']);
const MAX_IMPORT_DEPTH = 10;
const MAX_IMPORT_ARRAY_ITEMS = 500;

function sanitizeImportedValue(value: unknown, depth = 0): unknown {
  if (depth > MAX_IMPORT_DEPTH) {
    return null;
  }
  if (
    value === null ||
    typeof value === 'string' ||
    typeof value === 'boolean'
  ) {
    return value;
  }
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : 0;
  }
  if (Array.isArray(value)) {
    return value
      .slice(0, MAX_IMPORT_ARRAY_ITEMS)
      .map((item) => sanitizeImportedValue(item, depth + 1));
  }
  if (typeof value === 'object') {
    const clean: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (DANGEROUS_KEYS.has(k)) continue;
      clean[k] = sanitizeImportedValue(v, depth + 1);
    }
    return clean;
  }
  return null;
}

export function isValidWorkspaceKeyValue(key: string, value: unknown): boolean {
  if (DANGEROUS_KEYS.has(key)) {
    return false;
  }
  if (ALLOWED_ARRAY_KEYS.has(key)) {
    return Array.isArray(value);
  }
  if (ALLOWED_OBJECT_KEYS.has(key)) {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
  }
  if (ALLOWED_PRIMITIVE_KEYS.has(key)) {
    return typeof value === 'string' || (typeof value === 'number' && Number.isFinite(value));
  }
  return false;
}

export function parseAndValidateBackupPayload(jsonText: string): Record<string, unknown> {
  if (typeof jsonText !== 'string' || jsonText.length === 0) {
    throw new Error('Backup file is empty.');
  }
  if (jsonText.length > MAX_BACKUP_IMPORT_BYTES) {
    throw new Error('Backup file exceeds the 2 MB safety limit.');
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    throw new Error('Backup file is not valid JSON.');
  }

  if (
    !parsed ||
    typeof parsed !== 'object' ||
    !('data' in parsed) ||
    typeof (parsed as { data?: unknown }).data !== 'object' ||
    (parsed as { data?: unknown }).data === null ||
    Array.isArray((parsed as { data?: unknown }).data)
  ) {
    throw new Error('Invalid AusAI workspace backup format.');
  }

  const rawData = (parsed as { data: Record<string, unknown> }).data;
  const validated: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(rawData)) {
    if (key.startsWith(WORKSPACE_PREFIX) && isValidWorkspaceKeyValue(key, value)) {
      validated[key] = sanitizeImportedValue(value);
    }
  }

  if (Object.keys(validated).length === 0) {
    throw new Error('No valid AusAI workspace keys found in backup file.');
  }

  return validated;
}

export function exportWorkspaceSnapshot(): string {
  const payload: Record<string, unknown> = {};
  for (let i = 0; i < window.localStorage.length; i += 1) {
    const key = window.localStorage.key(i);
    if (key && key.startsWith(WORKSPACE_PREFIX)) {
      const rawVal = window.localStorage.getItem(key);
      if (rawVal !== null) {
        try {
          const parsedVal = JSON.parse(rawVal);
          if (isValidWorkspaceKeyValue(key, parsedVal)) {
            payload[key] = parsedVal;
          }
        } catch {
          // Skip corrupted key
        }
      }
    }
  }
  return JSON.stringify(
    {
      schemaVersion: 2,
      exportedAt: new Date().toISOString(),
      app: 'AusAI & Sailing HQ Rebuild Master Engine',
      data: payload,
    },
    null,
    2
  );
}

export function importWorkspaceSnapshot(jsonText: string): number {
  const validated = parseAndValidateBackupPayload(jsonText);
  const entries = Object.entries(validated);
  for (const [key, value] of entries) {
    window.localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new CustomEvent('ausai-storage-sync', { detail: { key } }));
  }
  return entries.length;
}

/**
 * Neutralizes spreadsheet formula injection (CSV injection) and quotes RFC 4180 cells safely.
 */
export function escapeCsvCell(value: string | number | null | undefined): string {
  const raw = value === null || value === undefined ? '' : String(value);
  const neutralized = /^[\s]*[=+\-@]|^[\t\r]/.test(raw) ? `'${raw}` : raw;
  if (/[",\r\n]/.test(neutralized)) {
    return `"${neutralized.replace(/"/g, '""')}"`;
  }
  return neutralized;
}

export function buildCsvDocument(headers: string[], rows: (string | number | null | undefined)[][]): string {
  const lines = [
    headers.map((h) => escapeCsvCell(h)).join(','),
    ...rows.map((row) => row.map((cell) => escapeCsvCell(cell)).join(',')),
  ];
  return lines.join('\r\n');
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below when Clipboard API is blocked in restricted iframe contexts
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
