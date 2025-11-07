import type { NextApiRequest, NextApiResponse } from 'next';
import { IncomingForm } from 'formidable';
import fs from 'fs';
import path from 'path';
import { verifyToken } from '@/lib/auth';
import { getPortfolioData, savePortfolioData } from '@/lib/data';

export const config = {
  api: {
    bodyParser: false,
  },
};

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
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  if (!isAuthenticated(req)) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  try {
    const uploadDir = path.join(process.cwd(), 'public', 'resume');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const form = new IncomingForm({
      uploadDir: uploadDir,
      keepExtensions: true,
      maxFileSize: 10 * 1024 * 1024, // 10MB
    });

    form.parse(req, async (err, fields, files) => {
      if (err) {
        console.error('Error parsing form:', err);
        return res.status(500).json({ message: 'Error uploading file' });
      }

      const fileArray = files.resume;
      const file = Array.isArray(fileArray) ? fileArray[0] : fileArray;
      
      if (!file) {
        return res.status(400).json({ message: 'No file uploaded' });
      }

      // Check if file is PDF
      if (!file.mimetype || !file.mimetype.includes('pdf')) {
        // Delete uploaded file if not PDF
        if (fs.existsSync(file.filepath)) {
          fs.unlinkSync(file.filepath);
        }
        return res.status(400).json({ message: 'Only PDF files are allowed' });
      }

      // Rename file to resume.pdf
      const resumePath = path.join(uploadDir, 'resume.pdf');
      const oldPath = file.filepath;
      
      // Delete old resume if exists
      if (fs.existsSync(resumePath)) {
        fs.unlinkSync(resumePath);
      }

      // Move/rename file
      fs.renameSync(oldPath, resumePath);

      // Update portfolio data
      const portfolioData = getPortfolioData();
      portfolioData.profile.resume = '/resume/resume.pdf';
      savePortfolioData(portfolioData);

      return res.status(200).json({ 
        success: true, 
        url: '/resume/resume.pdf',
        message: 'Resume uploaded successfully' 
      });
    });
  } catch (error: any) {
    console.error('Error uploading resume:', error);
    return res.status(500).json({ message: error.message || 'Error uploading resume' });
  }
}

