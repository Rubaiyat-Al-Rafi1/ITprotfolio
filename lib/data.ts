import fs from 'fs';
import path from 'path';

const dataDirectory = path.join(process.cwd(), 'data');
const portfolioFile = path.join(dataDirectory, 'portfolio.json');

export interface PortfolioData {
  profile: {
    name: string;
    title: string;
    organization: string;
    institution: string;
    role: string;
    experience: string;
    bio: string;
    profilePicture?: string;
    resume?: string;
  };
  certifications: Array<{
    id: string;
    title: string;
    organization: string;
    year: string;
    awards: string[];
    image?: string;
  }>;
  education: Array<{
    id: string;
    degree: string;
    department: string;
    institution: string;
    course: string;
    duration: string;
    image?: string;
  }>;
  experience: Array<{
    id: string;
    position: string;
    organization: string;
    institution: string;
    duration: string;
    description: string;
    image?: string;
  }>;
  skills: string[];
  contact: {
    email: string;
    linkedin: string;
    phone: string;
  };
  gallery: Array<{
    id: string;
    title: string;
    image: string;
    description?: string;
  }>;
}

export function getPortfolioData(): PortfolioData {
  try {
    const fileContents = fs.readFileSync(portfolioFile, 'utf8');
    return JSON.parse(fileContents);
  } catch (error) {
    console.error('Error reading portfolio data:', error);
    throw error;
  }
}

export function savePortfolioData(data: PortfolioData): void {
  try {
    fs.writeFileSync(portfolioFile, JSON.stringify(data, null, 2), 'utf8');
  } catch (error) {
    console.error('Error saving portfolio data:', error);
    throw error;
  }
}

