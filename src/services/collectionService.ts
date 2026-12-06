import { supabase } from '@/lib/supabase/client';
import type { Collection } from '@/types/domain';

export async function fetchActiveCollections(): Promise<Collection[]> {
  const { data, error } = await supabase
    .from('collections')
    .select('*')
    .eq('is_active', true)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as Collection[];
}

export async function fetchCollectionBySlug(slug: string): Promise<Collection | null> {
  const { data, error } = await supabase
    .from('collections')
    .select('*')
    .eq('slug', slug)
    .eq('is_active', true)
    .single();
  if (error) {
    if (error.code === 'PGRST116') return null;
    throw error;
  }
  return data as Collection;
}

export async function fetchAllCollectionsAdmin(): Promise<Collection[]> {
  const { data, error } = await supabase
    .from('collections')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as Collection[];
}

export async function upsertCollection(payload: Partial<Collection> & { name: string; slug: string }) {
  const { data, error } = await supabase
    .from('collections')
    .upsert(payload)
    .select()
    .single();
  if (error) throw error;
  return data as Collection;
}
