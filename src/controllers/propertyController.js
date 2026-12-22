import mongoose from 'mongoose';
import { Property, buildSlug } from '../models/Property.js';
import { Inquiry } from '../models/Inquiry.js';
import { propertyInputSchema, propertyUpdateSchema } from '../utils/validators.js';

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function listProperties(req, res, next) {
  try {
    const {
      q,
      purpose,
      type,
      status,
      city,
      bhk,
      minPrice,
      maxPrice,
      featured,
      sort = 'newest',
      page = 1,
      limit = 12,
    } = req.query;

    const filter = {};

    if (purpose && ['sale', 'rent'].includes(purpose)) {
      filter.purpose = purpose;
    }

    if (type && ['villa', 'apartment', 'penthouse', 'commercial', 'plot', 'farmhouse'].includes(type)) {
      filter.type = type;
    }

    if (status && ['available', 'under_offer', 'sold', 'rented'].includes(status)) {
      filter.status = status;
    } else if (!req.query.includeAllStatuses) {
      filter.status = { $in: ['available', 'under_offer', 'sold', 'rented'] };
    }

    if (city && city !== 'all') {
      filter.city = new RegExp(`^${escapeRegex(String(city).trim())}$`, 'i');
    }

    if (bhk) {
      const bhkNum = Number(bhk);
      if (Number.isFinite(bhkNum) && bhkNum > 0) {
        filter.bedrooms = bhkNum >= 4 ? { $gte: 4 } : bhkNum;
      }
    }

    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice && Number.isFinite(Number(minPrice))) filter.price.$gte = Number(minPrice);
      if (maxPrice && Number.isFinite(Number(maxPrice))) filter.price.$lte = Number(maxPrice);
    }

    if (featured === 'true') {
      filter.featured = true;
    }

    if (q && String(q).trim()) {
      const regex = new RegExp(escapeRegex(String(q).trim()), 'i');
      filter.$or = [
        { title: regex },
        { locality: regex },
        { city: regex },
        { address: regex },
        { features: regex },
      ];
    }

    const sortMap = {
      newest: { featured: -1, createdAt: -1 },
      price_asc: { price: 1 },
      price_desc: { price: -1 },
      area_desc: { areaSqFt: -1 },
      popular: { views: -1, createdAt: -1 },
    };
    const sortBy = sortMap[sort] || sortMap.newest;

    const safePage = Math.max(1, Number(page) || 1);
    const safeLimit = Math.min(50, Math.max(1, Number(limit) || 12));
    const skip = (safePage - 1) * safeLimit;

    const [items, total, cities] = await Promise.all([
      Property.find(filter).sort(sortBy).skip(skip).limit(safeLimit).lean(),
      Property.countDocuments(filter),
      Property.distinct('city'),
    ]);

    res.json({
      items,
      pagination: {
        total,
        page: safePage,
        limit: safeLimit,
        pages: Math.max(1, Math.ceil(total / safeLimit)),
      },
      facets: {
        cities: cities.sort(),
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getPropertyByIdOrSlug(req, res, next) {
  try {
    const { id } = req.params;
    const isObjectId = mongoose.Types.ObjectId.isValid(id);
    const query = isObjectId ? { $or: [{ _id: id }, { slug: id }] } : { slug: id };

    const property = await Property.findOneAndUpdate(
      query,
      { $inc: { views: 1 } },
      { new: true }
    ).lean();

    if (!property) {
      return res.status(404).json({ error: 'Property listing not found.' });
    }

    res.json({ property });
  } catch (err) {
    next(err);
  }
}

export async function createProperty(req, res, next) {
  try {
    const data = propertyInputSchema.parse(req.body);
    const fallbackImages = {
      villa: '/images/hero-villa.jpg',
      penthouse: '/images/prop-penthouse.jpg',
      apartment: '/images/prop-apartment.jpg',
      commercial: '/images/prop-commercial.jpg',
      plot: '/images/prop-plot.jpg',
      farmhouse: '/images/prop-farmhouse.jpg',
    };

    const property = await Property.create({
      ...data,
      slug: buildSlug(data.title),
      images: data.images?.length ? data.images : [fallbackImages[data.type] || '/images/prop-apartment.jpg'],
    });

    res.status(201).json({ property });
  } catch (err) {
    next(err);
  }
}

export async function updateProperty(req, res, next) {
  try {
    const { id } = req.params;
    const data = propertyUpdateSchema.parse(req.body);

    const property = await Property.findByIdAndUpdate(id, data, {
      new: true,
      runValidators: true,
    }).lean();

    if (!property) {
      return res.status(404).json({ error: 'Property listing not found.' });
    }

    res.json({ property });
  } catch (err) {
    next(err);
  }
}

export async function deleteProperty(req, res, next) {
  try {
    const { id } = req.params;
    const property = await Property.findByIdAndDelete(id).lean();
    if (!property) {
      return res.status(404).json({ error: 'Property listing not found.' });
    }
    res.json({ message: 'Property listing removed.', id: property._id });
  } catch (err) {
    next(err);
  }
}

export async function getDashboardStats(_req, res, next) {
  try {
    const [
      totalProperties,
      availableProperties,
      saleCount,
      rentCount,
      soldOrRentedCount,
      totalInquiries,
      newInquiries,
      viewsAgg,
    ] = await Promise.all([
      Property.countDocuments(),
      Property.countDocuments({ status: 'available' }),
      Property.countDocuments({ purpose: 'sale' }),
      Property.countDocuments({ purpose: 'rent' }),
      Property.countDocuments({ status: { $in: ['sold', 'rented'] } }),
      Inquiry.countDocuments(),
      Inquiry.countDocuments({ status: 'new' }),
      Property.aggregate([{ $group: { _id: null, totalViews: { $sum: '$views' } } }]),
    ]);

    res.json({
      stats: {
        totalProperties,
        availableProperties,
        saleCount,
        rentCount,
        soldOrRentedCount,
        totalInquiries,
        newInquiries,
        totalViews: viewsAgg[0]?.totalViews || 0,
      },
    });
  } catch (err) {
    next(err);
  }
}
