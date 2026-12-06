import type { ProductCondition } from '@/types/domain';

export const CONDITION_META: Record<
  ProductCondition,
  { label: string; badgeClass: string; description: string }
> = {
  like_new: {
    label: 'Like New',
    badgeClass: 'bg-[#C4FF45] text-[#101010] border-[#101010]',
    description: 'Appears unworn or worn once. Crisp fabric, zero visible flaws or fading.',
  },
  excellent: {
    label: 'Excellent',
    badgeClass: 'bg-[#101010] text-[#F5F3ED] border-[#101010]',
    description: 'Minimal signs of gentle wear. Clean structure, intact prints, and strong colour.',
  },
  good: {
    label: 'Good',
    badgeClass: 'bg-[#FFFFFF] text-[#101010] border-[#101010]',
    description: 'Authentic vintage wear or light natural fading. Any minor marks are noted.',
  },
  fair: {
    label: 'Fair',
    badgeClass: 'bg-[#F5F3ED] text-[#737373] border-[#737373]',
    description: 'Noticeable vintage distressing, patina, or minor repairs. Priced accordingly.',
  },
};
