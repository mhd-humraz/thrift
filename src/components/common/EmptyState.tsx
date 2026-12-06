import { Link } from 'react-router-dom';

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  actionTo?: string;
  onAction?: () => void;
}

export function EmptyState({
  title,
  description,
  actionLabel,
  actionTo,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="border border-[#101010] bg-white p-8 md:p-12 text-center">
      <p className="font-mono text-xs uppercase tracking-widest text-[#737373] mb-2">
        Thrift Brands
      </p>
      <h2 className="font-display text-2xl md:text-3xl uppercase mb-2">{title}</h2>
      <p className="text-sm text-[#737373] max-w-md mx-auto mb-6">{description}</p>
      {actionLabel && actionTo && (
        <Link
          to={actionTo}
          className="inline-block px-6 py-3 bg-[#101010] text-[#F5F3ED] font-heading text-xs uppercase tracking-wider hover:bg-[#2455FF] transition-colors"
        >
          {actionLabel}
        </Link>
      )}
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="inline-block px-6 py-3 bg-[#101010] text-[#F5F3ED] font-heading text-xs uppercase tracking-wider hover:bg-[#2455FF] transition-colors"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
