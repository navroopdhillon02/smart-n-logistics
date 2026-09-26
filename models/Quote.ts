import mongoose from 'mongoose';

const QuoteSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
    },
    company: String,
    serviceType: {
      type: String,
      required: [true, 'Service type is required'],
    },
    message: {
      type: String,
      required: [true, 'Message is required'],
    },
    status: {
      type: String,
      enum: ['pending', 'reviewed', 'responded'],
      default: 'pending',
    },
    response: String,
  },
  { timestamps: true }
);

export default mongoose.models.Quote || mongoose.model('Quote', QuoteSchema);
