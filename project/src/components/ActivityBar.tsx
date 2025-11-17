'use client';

import { useState } from 'react';
import clsx from 'clsx';

const ACTIVITIES = [
  { id: 'canvas', label: 'Canvas', glyph: '⌘' },
  { id: 'components', label: 'Components', glyph: '▢' },
  { id: 'datasets', label: 'Datasets', glyph: '☷' },
  { id: 'ai', label: 'AI Assist', glyph: '✦' },
  { id: 'flows', label: 'Flows', glyph: '⇄' },
];

export const ActivityBar = () => {
  const [active, setActive] = useState('canvas');

  return (
    <aside className="flex h-screen w-14 flex-col items-center justify-between border-r border-[#111827] bg-[#05070d] py-4 text-[#9baecf]">
      <div className="flex flex-col items-center gap-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#38bdf8] to-[#2563eb] text-sm font-semibold text-white shadow-lg shadow-blue-700/40">
          OD
        </div>
        <nav className="flex flex-col items-center gap-2 text-xs">
          {ACTIVITIES.map((activity) => (
            <button
              key={activity.id}
              onClick={() => setActive(activity.id)}
              className={clsx(
                'flex h-11 w-11 flex-col items-center justify-center rounded-xl border border-transparent transition-all',
                'hover:border-[#1f2937] hover:bg-[#0b1120]',
                active === activity.id && 'border-[#2563eb] bg-[#0b1120] text-[#e0f2ff]',
              )}
            >
              <span className="text-lg leading-none">{activity.glyph}</span>
            </button>
          ))}
        </nav>
      </div>
      <div className="flex flex-col items-center gap-3 text-[10px] uppercase tracking-widest text-[#4b5563]">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#1f2937] bg-[#0b1120]">
          ?
        </div>
        <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#1f2937] bg-[#0b1120]">
          ⚙
        </div>
      </div>
    </aside>
  );
};

