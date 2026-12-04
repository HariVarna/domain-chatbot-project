export class ExternalApiError extends Error {
  constructor(
    public readonly provider: string,
    message: string,
    public readonly status?: number
  ) {
    super(message);
    this.name = 'ExternalApiError';
  }
}

export async function fetchJson<T>(
  provider: string,
  url: string,
  init: RequestInit = {},
  timeoutMs = 10000
): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      ...init,
      headers: {
        'User-Agent': 'GameNexusAI/1.0 (https://github.com/gamenexus-ai)',
        ...(init.headers ?? {}),
      },
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new ExternalApiError(
        provider,
        `${provider} returned HTTP ${response.status}`,
        response.status
      );
    }

    try {
      return (await response.json()) as T;
    } catch {
      throw new ExternalApiError(provider, `${provider} returned invalid JSON`);
    }
  } catch (error) {
    if (error instanceof ExternalApiError) throw error;
    if (error instanceof Error && error.name === 'AbortError') {
      throw new ExternalApiError(provider, `${provider} request timed out`);
    }
    throw new ExternalApiError(
      provider,
      error instanceof Error ? error.message : `${provider} request failed`
    );
  } finally {
    clearTimeout(timer);
  }
}
