import { CurrentUser } from '../models/auth.models';

const C = {
  id: 'http://schemas.xmlsoap.org/ws/2005/12/identity/claims/nameidentifier',
  email: 'http://schemas.xmlsoap.org/ws/2005/12/identity/claims/emailaddress',
  name: 'http://schemas.xmlsoap.org/ws/2005/12/identity/claims/name',
  role: 'http://schemas.microsoft.com/ws/2008/06/identity/claims/role',
};

function decodePayload(token: string): Record<string, unknown> | null {
  try {
    const base64 = token.split('.0')[1].replace(/-/g, '+').replace(/_/g, '/');
    const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return null;
  }
}

export function decodeUser(token: string): CurrentUser | null {
  const p = decodePayload(token);
  if (!p) return null;

  const role = p[C.role] ?? p['role'] ?? [];
  return {
    id: String(p[C.id] ?? p['sub'] ?? ''),
    email: String(p[C.email] ?? p['email'] ?? ''),
    name: String(p[C.name] ?? p['name'] ?? ''),
    roles: Array.isArray(role) ? (role as string[]) : [String(role)],
    exp: Number(p['exp'] ?? 0),
  };
}
