import type { Category } from './types';
export const categories: Category[] = [
  { slug: 'finance', name: 'Finance', description: 'Money made simple • Loans • interest • savings and tax in plain words', image: '/images/finance.svg', color: '#2563eb' },
  { slug: 'math', name: 'Math', description: 'Clear answers for school • work and home • Geometry • algebra and percentages', image: '/images/math.svg', color: '#7c3aed' },
  { slug: 'health-and-fitness', name: 'Health and Fitness', description: 'Know your body • BMI • calories • heart rate and healthy targets', image: '/images/health.svg', color: '#059669' },
  { slug: 'construction-and-home', name: 'Construction and Home', description: 'Plan a job before you buy • Paint • concrete • tiles and flooring', image: '/images/construction.svg', color: '#d97706' },
  { slug: 'business-and-profit', name: 'Business and Profit', description: 'Price with confidence • Margin • markup • break even and ROI', image: '/images/business.svg', color: '#0e7490' },
  { slug: 'date-and-time', name: 'Date and Time', description: 'Dates and times without the guesswork • Age • days between dates and more', image: '/images/date-time.svg', color: '#db2777' },
  { slug: 'unit-converters', name: 'Unit Converters', description: 'Change one unit to another in a second • Length • weight • temperature and more', image: '/images/units.svg', color: '#4d7c0f' },
  { slug: 'science', name: 'Science', description: 'Simple physics and science • Force • energy • speed and density', image: '/images/science.svg', color: '#4338ca' },
  { slug: 'everyday-life', name: 'Everyday Life', description: 'Small daily maths • solved fast • Tips • discounts • bills and cooking', image: '/images/everyday.svg', color: '#ea580c' },
  { slug: 'crypto-and-investment', name: 'Crypto and Investment', description: 'Check crypto profit and returns before you decide', image: '/images/crypto.svg', color: '#b45309' },
  { slug: 'travel', name: 'Travel', description: 'Plan trips with ease • Fuel cost • travel time and distance', image: '/images/travel.svg', color: '#0284c7' },
];
export const categoryBySlug = (slug: string) => categories.find(c => c.slug === slug);
export const categoryName = (slug: string) => categoryBySlug(slug)?.name || slug;
