import { supabase } from '@/lib/supabase/client';
import type { Category } from '@/types/domain';

export async function fetchActiveCategories(): Promise<Category[]> {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .eq('is_active', true)
    .order('display_order', { ascending: true });
  if (error) throw error;
  return (data ?? []) as Category[];
}

export async function fetchCategoryBySlug(slug: string): Promise<Category | null> {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .eq('slug', slug)
    .eq('is_active', true)
    .single();
  if (error) {
    if (error.code === 'PGRST116') return null;
    throw error;
  }
  return data as Category;
}

export async function fetchAllCategoriesAdmin(): Promise<Category[]> {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .order('display_order', { ascending: true });
  if (error) throw error;
  return (data ?? []) as Category[];
}

export async function upsertCategory(payload: Partial<Category> & { name: string; slug: string }) {
  const { data, error } = await supabase
    .from('categories')
    .upsert(payload)
    .select()
    .single();
  if (error) throw error;
  return data as Category;
}
