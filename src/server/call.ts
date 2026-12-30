import { fetch } from 'expo/fetch';
import { readNetworkFailure } from '@/portal/http/errors';
import { SERVER_URL } from '@/shared/config/app';
import { readServerFailure, ServerError } from './errors';

export interface ServerRequest {
  method?: 'GET' | 'POST' | 'DELETE';
  body?: object;
  token?: string;
  headers?: Record<string, string>;
  timeout?: number;
}

export type CallServer = (path: string, request?: ServerRequest) => Promise<unknown>;

const DEFAULT_TIMEOUT = 20000;

export const callServer: CallServer = async (path, { method = 'GET', body, token, headers: extra, timeout = DEFAULT_TIMEOUT } = {}) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  const headers: Record<string, string> = { Accept: 'application/json', ...(body ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}), ...extra };
  try {
    const response = await fetch(`${SERVER_URL}/api/${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined, credentials: 'omit', signal: controller.signal });
    const text = await response.text();
    let answer: unknown = null;
    try {
      answer = JSON.parse(text);
    } catch {
      throw new ServerError('down');
    }
    if (!response.ok || (answer as { success?: unknown } | null)?.success !== true) throw readServerFailure(response.status, answer);
    return answer;
  } catch (error) {
    if (error instanceof ServerError) throw error;
    if (controller.signal.aborted) throw new ServerError('timeout');
    throw new ServerError(readNetworkFailure(error).kind === 'offline' ? 'offline' : 'down');
  } finally {
    clearTimeout(timer);
  }
};