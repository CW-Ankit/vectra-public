import { SignJWT, jwtVerify } from 'jose';
import bcrypt from 'bcryptjs';

const secretKey = 'secret'; // Should be in env
const key = new TextEncoder().encode(process.env.JWT_SECRET || secretKey);

export async function hashPassword(password: string) {
  return await bcrypt.hash(password, 10);
}

export async function comparePassword(password: string, hash: string) {
  return await bcrypt.compare(password, hash);
}

export async function encrypt(payload: any) {
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('2h')
    .sign(key);
}

export async function decrypt(input: string): Promise<any> {
  const { payload } = await jwtVerify(input, key, {
    algorithms: ['HS256'],
  });
  return payload;
}

// Next.js Specific Helpers (can be separated later if needed)
export async function createSession(user: any, cookies: any) {
  const expires = new Date(Date.now() + 2 * 60 * 60 * 1000);
  const session = await encrypt({ user, expires });
  cookies.set('session', session, { expires, httpOnly: true });
}

export async function getSession(cookies: any) {
  const session = cookies.get('session')?.value;
  if (!session) return null;
  return await decrypt(session);
}
