import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';

export interface Identity {
  author: string;
  voter: string;
}

const options = { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY };

function keyOf(account: string): string {
  return `identity_${account.trim().toUpperCase().replace(/[^A-Z0-9]/g, '_')}`;
}

function readSecret(account: string): string {
  const saved = SecureStore.getItem(keyOf(account));
  if (saved) return saved;
  const secret = Array.from(Crypto.getRandomBytes(32), byte => byte.toString(16).padStart(2, '0')).join('');
  SecureStore.setItem(keyOf(account), secret, options);
  return secret;
}

export async function readIdentity(account: string, subject: string): Promise<Identity> {
  const secret = readSecret(account);
  const [author, voter] = await Promise.all(['author', 'voter'].map(role => Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `${secret}:${role}:${subject}`)));
  return { author, voter };
}

export function forgetIdentity(account: string): void {
  SecureStore.deleteItemAsync(keyOf(account)).catch(() => undefined);
}