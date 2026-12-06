import { supabase } from '@/lib/supabase/client';
import type { EnquiryStatus, WholesaleEnquiry } from '@/types/domain';

export async function submitWholesaleEnquiry(params: {
  customerName: string;
  businessName?: string;
  phone: string;
  location: string;
  category: string;
  requiredQuantity: number;
  message?: string;
}): Promise<string> {
  const { data, error } = await supabase.rpc('submit_wholesale_enquiry', {
    p_customer_name: params.customerName,
    p_business_name: params.businessName ?? '',
    p_phone: params.phone,
    p_location: params.location,
    p_category: params.category,
    p_required_quantity: params.requiredQuantity,
    p_message: params.message ?? '',
  });
  if (error) throw error;
  return data as string;
}

export async function fetchWholesaleEnquiriesAdmin(): Promise<WholesaleEnquiry[]> {
  const { data, error } = await supabase
    .from('wholesale_enquiries')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as WholesaleEnquiry[];
}

export async function updateWholesaleEnquiryStatusAdmin(id: string, status: EnquiryStatus) {
  const { data, error } = await supabase
    .from('wholesale_enquiries')
    .update({ status })
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data as WholesaleEnquiry;
}
