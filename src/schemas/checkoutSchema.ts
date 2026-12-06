import { z } from 'zod';

export const checkoutSchema = z.object({
  customerName: z.string().trim().min(2, 'Enter your full name'),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s]{10,15}$/, 'Enter a valid 10-digit phone or WhatsApp number'),
  deliveryAddress: z.string().trim().min(5, 'Enter your complete street / house address'),
  city: z.string().trim().min(2, 'Enter your city or town'),
  district: z.string().trim().min(2, 'Enter your district'),
  state: z.string().trim().min(2, 'Enter your state'),
  postalCode: z.string().trim().regex(/^[0-9]{6}$/, 'Enter a valid 6-digit PIN code'),
  customerNotes: z.string().trim().max(400, 'Notes must be under 400 characters').optional(),
  discountCode: z.string().trim().optional(),
  consentAccepted: z.literal(true, {
    errorMap: () => ({ message: 'Please confirm consent to share your order details via WhatsApp' }),
  }),
});

export type CheckoutFormValues = z.infer<typeof checkoutSchema>;
