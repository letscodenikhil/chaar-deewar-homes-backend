import mongoose from 'mongoose';
import { Inquiry } from '../models/Inquiry.js';
import { Property } from '../models/Property.js';
import { inquiryInputSchema, inquiryUpdateSchema } from '../utils/validators.js';

export async function createInquiry(req, res, next) {
  try {
    const parsed = inquiryInputSchema.parse(req.body);

    // Silent honeypot drop for spam bots
    if (parsed.website && parsed.website.trim().length > 0) {
      return res.status(201).json({
        message: 'Thank you. Nikhil will get back to you shortly.',
      });
    }

    let propertyId = null;
    let propertyTitle = parsed.propertyTitle || '';

    if (parsed.property && mongoose.Types.ObjectId.isValid(parsed.property)) {
      const existing = await Property.findById(parsed.property).select('title').lean();
      if (existing) {
        propertyId = existing._id;
        propertyTitle = existing.title;
      }
    }

    const inquiry = await Inquiry.create({
      name: parsed.name,
      email: parsed.email,
      phone: parsed.phone,
      intent: parsed.intent,
      property: propertyId,
      propertyTitle,
      preferredDate: parsed.preferredDate,
      budget: parsed.budget,
      message: parsed.message,
    });

    res.status(201).json({
      message: 'Thank you! Your inquiry has been received. Nikhil will contact you within 2 business hours.',
      inquiry: {
        id: inquiry._id,
        status: inquiry.status,
        createdAt: inquiry.createdAt,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function listInquiries(req, res, next) {
  try {
    const { status } = req.query;
    const filter = {};
    if (status && ['new', 'contacted', 'scheduled', 'closed'].includes(status)) {
      filter.status = status;
    }

    const items = await Inquiry.find(filter)
      .sort({ createdAt: -1 })
      .limit(200)
      .lean();

    res.json({ items });
  } catch (err) {
    next(err);
  }
}

export async function updateInquiry(req, res, next) {
  try {
    const { id } = req.params;
    const data = inquiryUpdateSchema.parse(req.body);

    const inquiry = await Inquiry.findByIdAndUpdate(id, data, {
      new: true,
      runValidators: true,
    }).lean();

    if (!inquiry) {
      return res.status(404).json({ error: 'Inquiry not found.' });
    }

    res.json({ inquiry });
  } catch (err) {
    next(err);
  }
}

export async function deleteInquiry(req, res, next) {
  try {
    const { id } = req.params;
    const inquiry = await Inquiry.findByIdAndDelete(id).lean();
    if (!inquiry) {
      return res.status(404).json({ error: 'Inquiry not found.' });
    }
    res.json({ message: 'Inquiry deleted.', id: inquiry._id });
  } catch (err) {
    next(err);
  }
}
