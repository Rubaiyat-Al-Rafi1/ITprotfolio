import type { NextApiRequest, NextApiResponse } from 'next';
import { verifyToken } from '@/lib/auth';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const token = req.cookies.admin_token || req.headers.authorization?.replace('Bearer ', '');

  if (!token) {
    return res.status(401).json({ authenticated: false });
  }

  const decoded = verifyToken(token);

  if (!decoded) {
    return res.status(401).json({ authenticated: false });
  }

  res.status(200).json({ authenticated: true });
}

