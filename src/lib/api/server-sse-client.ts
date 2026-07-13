export interface ChatRequest {
  ten_id?: string;
  stg_id?: string;
  question: string;
}

export type SSEEventName = 'token' | 'metadata' | 'end' | (string & {});

export interface StreamResponse {
  event: SSEEventName | null;
  data: string;
}

export interface ServerSSEOptions {
  baseUrl: string;
  withCredentials?: boolean;
  headers?: HeadersInit;
  path?: string;
  signal?: AbortSignal;
}

function parseSSEBlock(block: string): StreamResponse {
  let event: SSEEventName | null = null;
  const dataLines: string[] = [];

  for (const line of block.split(/\r?\n/)) {
    if (!line) continue;
    if (line.startsWith('event:')) {
      event = line.slice(6).trim().toLowerCase() as SSEEventName;
    } else if (line.startsWith('data:')) {
      const s = line.slice(5);
      dataLines.push(s.startsWith(' ') ? s.slice(1) : s);
    }
  }

  return { event, data: dataLines.join('\n') };
}

/**
 * SSE POST request (client luôn stream)
 */
export async function* streamPrediction(
  req: ChatRequest,
  opts: ServerSSEOptions,
): AsyncGenerator<StreamResponse, void, unknown> {
  const url = `${opts.baseUrl}${opts.path ?? '/prediction'}`;

  const headers = new Headers({
    'Content-Type': 'application/json',
    Accept: 'text/event-stream',
  });

  if (opts.headers) {
    const custom = new Headers(opts.headers);
    custom.forEach((value, key) => headers.set(key, value));
  }

  try {
    const token =
      typeof localStorage !== 'undefined'
        ? localStorage.getItem('authToken')
        : null;
    if (token && !headers.has('Authorization')) {
      headers.set(
        'Authorization',
        token.toLowerCase().startsWith('bearer ') ? token : `Bearer ${token}`,
      );
    }
  } catch {
    console.error('ERROR');
  }

  // === send request ===
  const res = await fetch(url, {
    method: 'POST',
    headers,
    body: JSON.stringify(req),
    credentials: opts.withCredentials ? 'include' : 'same-origin',
    signal: opts.signal,
  });

  if (!res.ok || !res.body) {
    if (res.status === 401 && typeof window !== 'undefined') {
      import('@/lib/store/authStore')
        .then(({ useAuthStore }) => {
          const { logout } = useAuthStore.getState();
          logout();
          window.location.href = '/';
        })
        .catch((err) =>
          console.error('Failed to load authStore for logout', err),
        );
    }
    throw new Error(`HTTP ${res.status}`);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder('utf-8');
  let buffer = '';

  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;

      if (value) buffer += decoder.decode(value, { stream: true });

      const blocks = buffer.split(/\r?\n\r?\n/);
      buffer = blocks.pop() ?? '';

      for (const block of blocks) {
        const evt = parseSSEBlock(block);
        yield evt;
      }
    }

    if (buffer.trim().length > 0) {
      yield parseSSEBlock(buffer);
    }
  } finally {
    try {
      await reader.cancel();
      reader.releaseLock();
    } catch {
      /* ignore */
    }
  }
}
