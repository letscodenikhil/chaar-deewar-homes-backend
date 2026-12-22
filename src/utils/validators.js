import { z } from 'zod';

const safeImageUrl = z
  .string()
  .trim()
  .min(1)
  .refine(
    (val) => val.startsWith('/') || val.startsWith('https://') || val.startsWith('http://'),
    'Image URL must start with /, http://, or https://'
  );

export const propertyInputSchema = z.object({
  title: z.string().trim().min(4).max(140),
  purpose: z.enum(['sale', 'rent']),
  type: z.enum(['villa', 'apartment', 'penthouse', 'commercial', 'plot', 'farmhouse']),
  status: z.enum(['available', 'under_offer', 'sold', 'rented']).optional(),
  price: z.coerce.number().positive().max(100_000_000_000),
  areaSqFt: z.coerce.number().positive().max(10_000_000),
  bedrooms: z.coerce.number().int().min(0).max(20).optional().default(0),
  bathrooms: z.coerce.number().int().min(0).max(20).optional().default(0),
  parking: z.coerce.number().int().min(0).max(20).optional().default(1),
  city: z.string().trim().min(2).max(80),
  locality: z.string().trim().min(2).max(100),
  address: z.string().trim().min(4).max(260),
  description: z.string().trim().min(20).max(2400),
  features: z.array(z.string().trim().min(1).max(60)).max(20).optional().default([]),
  images: z.array(safeImageUrl).min(1).max(10).optional(),
  featured: z.coerce.boolean().optional().default(false),
  reraId: z.string().trim().max(80).optional().default(''),
  facing: z.string().trim().max(40).optional().default('East'),
  possession: z.string().trim().max(60).optional().default('Ready to Move'),
});

export const propertyUpdateSchema = propertyInputSchema.partial();

export const inquiryInputSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your full name').max(100),
  email: z.string().trim().email('Please enter a valid email address').max(160),
  phone: z
    .string()
    .trim()
    .min(7, 'Please enter a valid phone number')
    .max(30)
    .regex(/^[+\d\s\-()]+$/, 'Phone number can only include digits, +, spaces, hyphens, or parentheses'),
  intent: z.enum(['buy', 'rent', 'sell', 'consultation', 'site_visit']).optional().default('consultation'),
  property: z.string().trim().optional().nullable(),
  propertyTitle: z.string().trim().max(160).optional().default(''),
  preferredDate: z.string().trim().max(40).optional().default(''),
  budget: z.string().trim().max(80).optional().default(''),
  message: z.string().trim().min(10, 'Please share at least 10 characters about your requirement').max(2000),
  website: z.string().optional(), // honeypot
});

export const inquiryUpdateSchema = z.object({
  status: z.enum(['new', 'contacted', 'scheduled', 'closed']).optional(),
  notes: z.string().trim().max(1000).optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});
