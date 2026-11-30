import { createHmac } from 'crypto';

const b64 = (value: string) => Buffer.from(value).toString('base64url');

export function makeToken(payload: Record<string, unknown>, secret: string, expiresInSeconds = 3600): string {
  const now = Math.floor(Date.now() / 1000);
  const header = b64(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = b64(JSON.stringify({ ...payload, iat: now - 7200, exp: now + expiresInSeconds }));
  const signature = createHmac('sha256', secret).update(`${header}.${body}`).digest('base64url');
  return `${header}.${body}.${signature}`;
}
export function tamperRole(token: string, role: string): string {
  const [header, body, signature] = token.split('.');
  const data = JSON.parse(Buffer.from(body, 'base64url').toString());
  return `${header}.${b64(JSON.stringify({ ...data, role }))}.${signature}`;
}