export function extractYoutubeId(input: string): string | null {
  const value = input.trim();
  if (!value) return null;

  const patterns = [
    /(?:youtube\.com\/watch\?v=)([a-zA-Z0-9_-]{11})/,
    /(?:youtu\.be\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
    /^([a-zA-Z0-9_-]{11})$/,
  ];

  for (const pattern of patterns) {
    const match = value.match(pattern);
    if (match?.[1]) return match[1];
  }

  try {
    const url = new URL(value);
    const v = url.searchParams.get('v');
    if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) return v;
  } catch {
    // not a URL
  }

  return null;
}

export function normalizeCaptions(raw: unknown): {
  text: string;
  translation: string | null;
  start_ms: number;
  end_ms: number | null;
  idx: number;
}[] {
  const record = raw as Record<string, unknown> | unknown[] | null;
  const list = Array.isArray(record)
    ? record
    : Array.isArray((record as Record<string, unknown>)?.captions)
      ? ((record as Record<string, unknown>).captions as unknown[])
      : Array.isArray((record as Record<string, unknown>)?.lines)
        ? ((record as Record<string, unknown>).lines as unknown[])
        : Array.isArray((record as Record<string, unknown>)?.transcript)
          ? ((record as Record<string, unknown>).transcript as unknown[])
          : [];

  return list.map((item, idx) => {
    const c = item as Record<string, unknown>;
    const offset = Number(c.start_ms ?? c.offset ?? (Number(c.start) || 0) * 1000);
    const duration = c.duration != null ? Number(c.duration) : null;
    const end =
      c.end_ms != null
        ? Number(c.end_ms)
        : duration != null
          ? offset + (duration > 1000 ? duration : duration * 1000)
          : null;

    return {
      text: String(c.text ?? c.arabic ?? ''),
      translation: (c.translation as string) || (c.en as string) || null,
      start_ms: Number.isFinite(offset) ? offset : 0,
      end_ms: end != null && Number.isFinite(end) ? end : null,
      idx,
    };
  });
}

export function tokenizeLine(text: string): string[] {
  return text.split(/(\s+)/).filter((part) => part.length > 0);
}

export const DEMO_YOUTUBE_URL = 'https://www.youtube.com/watch?v=Kou_u9Lb4Vs';
