import { Link } from 'react-router-dom';
import { useStoreSettings } from '@/hooks/useStoreSettings';

export function AnnouncementBar() {
  const { data: settings } = useStoreSettings();
  const announcement = settings?.announcement;

  if (!announcement?.enabled || !announcement.text) return null;

  return (
    <div className="bg-[#101010] text-[#F5F3ED] border-b border-[#2a2a2a] px-4 py-2 text-center">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
        <span className="font-mono text-[11px] uppercase tracking-wider">{announcement.text}</span>
        {announcement.cta_text && announcement.cta_url && (
          <Link
            to={announcement.cta_url}
            className="px-2 py-0.5 bg-[#C4FF45] text-[#101010] font-mono text-[10px] font-bold uppercase tracking-wider hover:bg-[#2455FF] hover:text-white transition-colors"
          >
            {announcement.cta_text}
          </Link>
        )}
      </div>
    </div>
  );
}
