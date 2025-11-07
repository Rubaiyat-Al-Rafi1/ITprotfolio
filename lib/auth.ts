import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123'; // Change this in production

// Hash password on first run (in production, store hashed password)
let hashedPassword: string | null = null;

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function generateToken(userId: string): string {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: '7d' });
}

export function verifyToken(token: string): { userId: string } | null {
  try {
    return jwt.verify(token, JWT_SECRET) as { userId: string };
  } catch (error) {
    return null;
  }
}

export async function authenticateAdmin(password: string): Promise<boolean> {
  // In production, fetch hashed password from database
  // For now, we'll hash the default password on first use
  if (!hashedPassword) {
    hashedPassword = await hashPassword(ADMIN_PASSWORD);
  }
  return verifyPassword(password, hashedPassword);
}

