// The 30 Super Saver Deals categories. Keep this list identical
// to the one on the website so category values match exactly.
export const CATEGORIES = [
  'Accommodation and Travel',
  'Accounting and Bookkeeping',
  'Architect and Design',
  'Automotive Services',
  'Beauticians',
  'Business Consultants',
  'Carpenters',
  'Catering',
  'Cleaning Services',
  'Courier Freight and Removals',
  'Conveyancers',
  'Eating Out',
  'Electricians',
  'Electronics and Supplies',
  'Financial Services',
  'Fitness',
  'Hairdressing',
  'Health and Well Being',
  'Home and Garden',
  'Kitchen',
  'Medical Services',
  'Pest Control',
  'Pet Care',
  'Photography and Video',
  'Plumbers',
  'Professional Services',
  'Real Estate',
  'Telecommunications',
  'Trades People',
  'Sporting Goods',
  'Website Design',
] as const

export type Category = (typeof CATEGORIES)[number]

export function isCategory(v: unknown): v is Category {
  return typeof v === 'string' && (CATEGORIES as readonly string[]).includes(v)
}
