'use client';

import clsx from 'clsx';
import { useEditorStore } from '@/store/editor';

export const TopBar = () => {
  const { exportTarget } = useEditorStore((state) => ({
    exportTarget: state.exportTarget,
  }));

  const breadcrumbs = ['open-design-ide', 'workspace', `canvas.${exportTarget}`];

  return (
    <header className="flex h-14 items-center justify-between border-b border-[#111a2a] bg-[#03050b]/70 px-4 backdrop-blur">
      <div className="flex items-center gap-3">
        <div className="rounded-full border border-[#11213a] bg-[#0b1625] px-4 py-1 text-xs font-semibold uppercase tracking-[0.28em] text-[#7aa2d7]">
          LIVE BETA
        </div>
        <nav className="flex items-center gap-2 text-sm text-[#6b7280]">
          {breadcrumbs.map((breadcrumb, index) => (
            <span key={breadcrumb} className={clsx(index === breadcrumbs.length - 1 && 'text-[#cbd5f5]')}>
              {breadcrumb}
              {index < breadcrumbs.length - 1 && <span className="mx-2 text-[#2f3b54]">/</span>}
            </span>
          ))}
        </nav>
      </div>
      <div className="flex items-center gap-3 text-xs">
        <div className="flex items-center gap-2 rounded-full border border-[#131e31] bg-[#0e1725] px-3 py-1 text-[#6b7280]">
          <span className="inline-flex h-2 w-2 animate-pulse rounded-full bg-[#22d3ee]" />
          <span>Fabric sync</span>
        </div>
        <div className="flex items-center gap-2 rounded-full border border-[#131e31] bg-[#0e1725] px-3 py-1 text-[#6b7280]">
          <span className="inline-flex h-2 w-2 rounded-full bg-[#34d399]" />
          <span>Monaco link</span>
        </div>
        <button className="rounded-full border border-[#1b2a41] bg-[#112e52] px-4 py-1 font-semibold text-[#e0f2ff] transition hover:border-[#2563eb]">
          Push to Vercel
        </button>
      </div>
    </header>
  );
};

