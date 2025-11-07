import type { NextApiRequest, NextApiResponse } from 'next';
import { verifyToken } from '@/lib/auth';
import { getPortfolioData as getData, savePortfolioData as saveData } from '@/lib/data';

function isAuthenticated(req: NextApiRequest): boolean {
  const token = req.cookies.admin_token || req.headers.authorization?.replace('Bearer ', '');
  if (!token) return false;
  const decoded = verifyToken(token);
  return decoded !== null;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method === 'GET') {
    try {
      const data = getData();
      return res.status(200).json(data);
    } catch (error) {
      console.error('Error fetching portfolio:', error);
      return res.status(500).json({ message: 'Error fetching portfolio data' });
    }
  }

  if (req.method === 'PUT') {
    if (!isAuthenticated(req)) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    try {
      const updatedData = req.body;
      saveData(updatedData);
      return res.status(200).json({ success: true, data: updatedData });
    } catch (error) {
      console.error('Error updating portfolio:', error);
      return res.status(500).json({ message: 'Error updating portfolio data' });
    }
  }

  return res.status(405).json({ message: 'Method not allowed' });
}

