import { SignJWT, jwtVerify } from 'jose';
import bcrypt from 'bcryptjs';

/**
 * Development fallback JWT secret.
 */
const secretKey = 'secret'; // Should be in env
/**
 * Shared signing key used for JWT helpers.
 */
const key = new TextEncoder().encode(process.env.JWT_SECRET || secretKey);

/**
 * Hashes a plain text password with bcrypt.
 *
 * @param password - Plain text password.
 * @returns Hashed password value.
 */
export async function hashPassword(password: string) {
  return await bcrypt.hash(password, 10);
}

/**
 * Compares a plain text password against a bcrypt hash.
 *
 * @param password - Candidate plain text password.
 * @param hash - Persisted password hash.
 * @returns Whether the password matches.
 */
export async function comparePassword(password: string, hash: string) {
  return await bcrypt.compare(password, hash);
}

/**
 * Signs and serializes a JWT payload.
 *
 * @param payload - Data to include in the token payload.
 * @returns Signed JWT string.
 */
export async function encrypt(payload: any) {
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('2h')
    .sign(key);
}

/**
 * Verifies and decodes a JWT string.
 *
 * @param input - Serialized JWT.
 * @returns Decoded payload.
 */
export async function decrypt(input: string): Promise<any> {
  const { payload } = await jwtVerify(input, key, {
    algorithms: ['HS256'],
  });
  return payload;
}

// Next.js Specific Helpers (can be separated later if needed)
/**
 * Creates a cookie-based session token for a user.
 *
 * @param user - User data to store in token payload.
 * @param cookies - Next.js cookie store helper.
 */
export async function createSession(user: any, cookies: any) {
  const expires = new Date(Date.now() + 2 * 60 * 60 * 1000);
  const session = await encrypt({ user, expires });
  cookies.set('session', session, { expires, httpOnly: true });
}

/**
 * Reads and decodes session token from cookies.
 *
 * @param cookies - Next.js cookie store helper.
 * @returns Session payload or null when no cookie exists.
 */
export async function getSession(cookies: any) {
  const session = cookies.get('session')?.value;
  if (!session) return null;
  return await decrypt(session);
}
