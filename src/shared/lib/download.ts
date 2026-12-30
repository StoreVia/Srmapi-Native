const TIMEOUT = 15000;

export async function downloadJson(url: string): Promise<unknown> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT);
  try {
    const response = await fetch(url, { headers: { Accept: 'application/json' }, cache: 'no-store', signal: controller.signal });
    if (!response.ok) throw new Error(`Status ${response.status}`);
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}