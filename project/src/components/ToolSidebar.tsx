'use client';

import { useMemo } from 'react';
import clsx from 'clsx';
import { nanoid } from 'nanoid';
import {
  COMPONENT_PRESETS,
  CanvasTool,
  useEditorStore,
} from '@/store/editor';

const TOOLS: { id: CanvasTool; label: string; hint: string }[] = [
  { id: 'select', label: 'Select', hint: 'V' },
  { id: 'rectangle', label: 'Rectangle', hint: 'R' },
  { id: 'ellipse', label: 'Ellipse', hint: 'O' },
  { id: 'text', label: 'Text', hint: 'T' },
  { id: 'frame', label: 'Frame', hint: 'F' },
];

export const ToolSidebar = () => {
  const { tool, setTool, elements, overwriteElements, zoom, setZoom } = useEditorStore((state) => ({
    tool: state.tool,
    setTool: state.setTool,
    elements: state.elements,
    overwriteElements: state.overwriteElements,
    zoom: state.zoom,
    setZoom: state.setZoom,
  }));

  const componentGroups = useMemo(() => COMPONENT_PRESETS, []);

  const handleInsertPreset = (presetId: string) => {
    const preset = componentGroups.find((group) => group.id === presetId);
    if (!preset) return;
    const offsetSeed = elements.length;
    const offsetX = ((offsetSeed % 5) - 2) * 18;
    const offsetY = ((Math.floor(offsetSeed / 5) % 5) - 2) * 18;

    const mapped = preset.elements.map((element) => ({
      ...element,
      id: nanoid(),
      left: element.left + offsetX,
      top: element.top + offsetY,
    }));

    overwriteElements([...elements, ...mapped]);
  };

  return (
    <aside className="flex h-screen w-72 flex-col border-r border-[#111827] bg-[#070b13] text-[#9ca3af]">
      <div className="border-b border-[#111827] px-5 py-4">
        <p className="text-xs uppercase tracking-[0.28em] text-[#4b5563]">Tools</p>
        <div className="mt-4 grid grid-cols-2 gap-2">
          {TOOLS.map((item) => (
            <button
              key={item.id}
              onClick={() => setTool(item.id)}
              className={clsx(
                'flex items-center justify-between rounded-xl border border-[#111827] bg-[#0d1523] px-3 py-2 text-sm transition',
                'hover:border-[#1f2a40] hover:bg-[#131f33]',
                tool === item.id && 'border-[#2563eb] bg-[#112341] text-[#e0f2ff]',
              )}
            >
              <span>{item.label}</span>
              <span className="rounded-lg bg-[#111c2d] px-2 py-0.5 text-[11px] font-semibold text-[#5b7aa6]">
                {item.hint}
              </span>
            </button>
          ))}
        </div>
        <div className="mt-6">
          <label htmlFor="zoom-level" className="flex items-center justify-between text-xs uppercase tracking-widest text-[#5b7aa6]">
            <span>Zoom</span>
            <span>{Math.round(zoom * 100)}%</span>
          </label>
          <input
            id="zoom-level"
            type="range"
            min={0.4}
            max={1.6}
            step={0.05}
            value={zoom}
            onChange={(event) => setZoom(Number(event.target.value))}
            className="mt-2 w-full accent-[#2563eb]"
          />
        </div>
      </div>
      <div className="flex-1 overflow-y-auto px-5 py-4">
        <p className="text-xs uppercase tracking-[0.24em] text-[#4b5563]">21st.dev Components</p>
        <div className="mt-3 space-y-4">
          {componentGroups.map((preset) => (
            <article
              key={preset.id}
              className="group rounded-2xl border border-[#111827] bg-gradient-to-b from-[#0d1622] to-[#090f1a] p-4 transition hover:border-[#1e2c45] hover:shadow-[0_25px_60px_-40px_rgba(37,99,235,0.9)]"
            >
              <header className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-[#f8fafc]">{preset.name}</h3>
                  <p className="text-xs text-[#6b7280]">{preset.description}</p>
                </div>
                <button
                  onClick={() => handleInsertPreset(preset.id)}
                  className="rounded-lg border border-[#1e3a5f] bg-[#0f1e31] px-3 py-1 text-xs font-semibold text-[#88bfff] transition group-hover:border-[#2563eb] group-hover:bg-[#102a4d]"
                >
                  Sync
                </button>
              </header>
              <p className="mt-3 text-xs leading-relaxed text-[#8491a8]">{preset.preview}</p>
            </article>
          ))}
        </div>
      </div>
      <div className="border-t border-[#111827] px-5 py-4">
        <p className="text-xs uppercase tracking-[0.24em] text-[#4b5563]">AI Suggestions</p>
        <ul className="mt-3 space-y-2 text-xs text-[#94a3b8]">
          <li className="rounded-xl border border-[#0f172a] bg-[#0c141f] px-3 py-2">
            Align hero text with auto layout grid (Cmd+Shift+G)
          </li>
          <li className="rounded-xl border border-[#0f172a] bg-[#0c141f] px-3 py-2">
            Convert CTA to reusable React component
          </li>
          <li className="rounded-xl border border-[#0f172a] bg-[#0c141f] px-3 py-2">
            Suggest Tailwind color tokens from design tokens
          </li>
        </ul>
      </div>
    </aside>
  );
};
