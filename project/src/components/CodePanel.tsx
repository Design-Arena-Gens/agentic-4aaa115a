'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import clsx from 'clsx';
import Editor from '@monaco-editor/react';
import { ExportTarget } from '@/lib/codegen';
import { useEditorStore } from '@/store/editor';

const EXPORT_TARGETS: { id: ExportTarget; label: string; hint: string }[] = [
  { id: 'react', label: 'React', hint: 'JSX' },
  { id: 'tailwind', label: 'Tailwind', hint: 'Utility' },
  { id: 'vue', label: 'Vue', hint: 'SFC' },
  { id: 'html', label: 'HTML', hint: 'Markup' },
];

export const CodePanel = () => {
  const {
    code,
    exportTarget,
    setExportTarget,
    syncFromCode,
    setCodeDraft,
    elements,
  } = useEditorStore((state) => ({
    code: state.code,
    exportTarget: state.exportTarget,
    setExportTarget: state.setExportTarget,
    syncFromCode: state.syncFromCode,
    setCodeDraft: state.setCodeDraft,
    elements: state.elements,
  }));

  const [isPendingSync, setIsPendingSync] = useState(false);
  const latestDraftRef = useRef(code);

  useEffect(() => {
    latestDraftRef.current = code;
  }, [code]);

  useEffect(() => {
    if (!isPendingSync) return;
    const timer = setTimeout(() => {
      syncFromCode(latestDraftRef.current);
      setIsPendingSync(false);
    }, 420);
    return () => clearTimeout(timer);
  }, [isPendingSync, syncFromCode]);

  const meta = useMemo(() => {
    const shapes = elements.length;
    const textNodes = elements.filter((item) => item.type === 'text').length;
    return {
      shapes,
      textNodes,
    };
  }, [elements]);

  return (
    <section className="flex h-full min-w-[440px] flex-1 flex-col overflow-hidden rounded-2xl border border-[#1f2937] bg-[#0b0f1a]">
      <header className="flex items-center justify-between border-b border-[#111a2a] bg-[#0f172a] px-4 py-3">
        <div>
          <h2 className="text-sm font-semibold text-[#f8fafc]">Code Sync</h2>
          <p className="text-xs text-[#5b708f]">Live React/Tailwind/Vue exports from canvas edits.</p>
        </div>
        <div className="flex items-center gap-2">
          {EXPORT_TARGETS.map((target) => (
            <button
              key={target.id}
              onClick={() => setExportTarget(target.id)}
              className={clsx(
                'flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-semibold transition',
                'border-[#19263a] bg-[#0b1625] text-[#8ba9d4] hover:border-[#223454]',
                exportTarget === target.id && 'border-[#2563eb] bg-[#112e52] text-[#e0f2ff]',
              )}
            >
              {target.label}
              <span className="rounded-md bg-[#0a182a] px-2 py-0.5 text-[10px] uppercase tracking-widest text-[#4b5f7e]">
                {target.hint}
              </span>
            </button>
          ))}
        </div>
      </header>
      <div className="flex flex-1 flex-col">
        <div className="flex-1 border-b border-[#111a2a] bg-[#05070d]">
          <Editor
            height="100%"
            value={code}
            onChange={(nextValue) => {
              const next = nextValue ?? '';
              latestDraftRef.current = next;
              setCodeDraft(next);
              setIsPendingSync(true);
            }}
            beforeMount={(monaco) => {
              monaco.editor.defineTheme('open-design-dark', {
                base: 'vs-dark',
                inherit: true,
                rules: [
                  { token: 'keyword', foreground: '8ab4f8' },
                  { token: 'string', foreground: 'c3e88d' },
                  { token: 'number', foreground: 'f78c6c' },
                  { token: 'comment', foreground: '5c6b8a' },
                ],
                colors: {
                  'editor.background': '#05070d',
                  'editorLineNumber.foreground': '#2f3b54',
                  'editorGutter.background': '#05070d',
                },
              });
            }}
            onMount={(editor, monaco) => {
              monaco.editor.setTheme('open-design-dark');
              editor.updateOptions({
                fontSize: 13,
                minimap: { enabled: false },
                fontFamily: 'JetBrains Mono, Menlo, Consolas, monospace',
                lineHeight: 20,
                smoothScrolling: true,
                padding: { top: 16 },
              });
            }}
            options={{
              scrollBeyondLastLine: false,
              renderLineHighlight: 'all',
              lineNumbers: 'on',
              wordWrap: 'on',
              automaticLayout: true,
            }}
            language={exportTarget === 'vue' ? 'html' : 'typescript'}
            theme="open-design-dark"
          />
        </div>
        <footer className="flex h-16 items-center justify-between bg-[#0f172a] px-4 text-xs text-[#5b708f]">
          <div className="flex items-center gap-4">
            <span className="rounded-lg border border-[#1b2a41] bg-[#0b1625] px-3 py-1 text-[#8ba9d4]">
              {meta.shapes} layers
            </span>
            <span className="rounded-lg border border-[#1b2a41] bg-[#0b1625] px-3 py-1 text-[#8ba9d4]">
              {meta.textNodes} text nodes
            </span>
            <span className={clsx('rounded-lg px-3 py-1', isPendingSync ? 'bg-[#2b3a52] text-[#9dbff7]' : 'bg-[#113057] text-[#7cb6ff]')}>
              {isPendingSync ? 'Syncing…' : 'Synced'}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                if (typeof navigator !== 'undefined' && navigator.clipboard) {
                  void navigator.clipboard.writeText(code);
                }
              }}
              className="rounded-lg border border-[#1e3a5f] bg-[#10213a] px-3 py-1 font-semibold text-[#8db6f8] transition hover:border-[#2563eb]"
            >
              Copy Code
            </button>
            <button
              onClick={() => syncFromCode(code)}
              className="rounded-lg border border-[#1e3a5f] bg-[#112e52] px-3 py-1 font-semibold text-[#e0f2ff] transition hover:border-[#2563eb]"
            >
              Refresh
            </button>
          </div>
        </footer>
      </div>
    </section>
  );
};

