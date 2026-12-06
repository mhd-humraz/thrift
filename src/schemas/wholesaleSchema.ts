import { z } from 'zod';

export const wholesaleEnquirySchema = z.object({
  customerName: z.string().trim().min(2, 'Enter your name'),
  businessName: z.string().trim().optional(),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s]{10,15}$/, 'Enter a valid phone / WhatsApp number'),
  location: z.string().trim().min(2, 'Enter your city / state'),
  category: z.string().trim().min(2, 'Select an interested category'),
  requiredQuantity: z.coerce.number().int().min(5, 'Minimum enquiry quantity is 5 pieces'),
  message: z.string().trim().max(600).optional(),
});

export type WholesaleEnquiryFormValues = z.infer<typeof wholesaleEnquirySchema>;
