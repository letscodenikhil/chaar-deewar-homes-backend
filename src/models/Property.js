import mongoose from 'mongoose';

const propertySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 140,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    purpose: {
      type: String,
      enum: ['sale', 'rent'],
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ['villa', 'apartment', 'penthouse', 'commercial', 'plot', 'farmhouse'],
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ['available', 'under_offer', 'sold', 'rented'],
      default: 'available',
      index: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
      index: true,
    },
    areaSqFt: {
      type: Number,
      required: true,
      min: 1,
    },
    bedrooms: {
      type: Number,
      default: 0,
      min: 0,
      max: 20,
    },
    bathrooms: {
      type: Number,
      default: 0,
      min: 0,
      max: 20,
    },
    parking: {
      type: Number,
      default: 1,
      min: 0,
      max: 20,
    },
    city: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    locality: {
      type: String,
      required: true,
      trim: true,
    },
    address: {
      type: String,
      required: true,
      trim: true,
      maxlength: 260,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2400,
    },
    features: {
      type: [String],
      default: [],
    },
    images: {
      type: [String],
      default: ['/images/prop-apartment.jpg'],
    },
    featured: {
      type: Boolean,
      default: false,
      index: true,
    },
    reraId: {
      type: String,
      trim: true,
      default: '',
    },
    facing: {
      type: String,
      trim: true,
      default: 'East',
    },
    possession: {
      type: String,
      trim: true,
      default: 'Ready to Move',
    },
    views: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

propertySchema.index({
  title: 'text',
  locality: 'text',
  city: 'text',
  description: 'text',
  features: 'text',
});

export function buildSlug(title) {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 80);
  const suffix = Math.random().toString(36).slice(2, 7);
  return `${base}-${suffix}`;
}

export const Property = mongoose.model('Property', propertySchema);
