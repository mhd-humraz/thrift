import { Link } from 'react-router-dom';
import { SeoHead } from '@/components/common/SeoHead';

export function NotFoundPage() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-5">
      <SeoHead title="404 Not Found" canonicalPath="/404" />
      <p className="font-mono text-xs uppercase tracking-widest text-[#DC2626]">Error 404</p>
      <h1 className="font-display text-6xl uppercase">Page Not Found</h1>
      <p className="text-sm text-[#737373]">
        The drop or page you are looking for does not exist or has been archived.
      </p>
      <Link
        to="/"
        className="inline-block px-6 py-3 bg-[#101010] text-[#C4FF45] font-heading text-xs uppercase tracking-wider hover:bg-[#2455FF] hover:text-white"
      >
        Back to Home
      </Link>
    </div>
  );
}
