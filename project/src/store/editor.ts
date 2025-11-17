'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { generateCodeForTarget, ExportTarget, parseDesignFromHtml } from '@/lib/codegen';

export type CanvasTool = 'select' | 'rectangle' | 'ellipse' | 'text' | 'frame';

export type CanvasElement = {
  id: string;
  type: 'rectangle' | 'ellipse' | 'text' | 'frame' | 'component';
  left: number;
  top: number;
  width: number;
  height: number;
  fill: string;
  stroke: string;
  strokeWidth: number;
  rotation: number;
  text?: string;
  fontSize?: number;
  fontFamily?: string;
  metadata?: Record<string, string>;
};

export type ComponentPreset = {
  id: string;
  name: string;
  description: string;
  preview: string;
  elements: CanvasElement[];
};

type EditorState = {
  tool: CanvasTool;
  elements: CanvasElement[];
  selectedElementId?: string;
  exportTarget: ExportTarget;
  code: string;
  zoom: number;
  isSyncingFromCode: boolean;
  setTool: (tool: CanvasTool) => void;
  setExportTarget: (target: ExportTarget) => void;
  setZoom: (zoom: number) => void;
  setSelectedElement: (id?: string) => void;
  setCodeDraft: (code: string) => void;
  syncFromCanvas: (elements: CanvasElement[]) => void;
  syncFromCode: (code: string) => void;
  overwriteElements: (elements: CanvasElement[]) => void;
};

export const useEditorStore = create<EditorState>()(
  persist(
    (set, get) => ({
      tool: 'select',
      elements: [],
      exportTarget: 'react',
      code: '',
      zoom: 1,
      isSyncingFromCode: false,
      setTool: (tool) => set({ tool }),
      setExportTarget: (exportTarget) => {
        const { elements } = get();
        const code = generateCodeForTarget(elements, exportTarget);
        set({ exportTarget, code });
      },
      setZoom: (zoom) => set({ zoom }),
      setSelectedElement: (selectedElementId) => set({ selectedElementId }),
      setCodeDraft: (code) => set({ code }),
      syncFromCanvas: (elements) => {
        const target = get().exportTarget;
        const code = generateCodeForTarget(elements, target);
        set({ elements, code });
      },
      syncFromCode: (code) => {
        const { exportTarget } = get();
        set({ isSyncingFromCode: true, code });
        try {
          const parsed = parseDesignFromHtml(code);
          const sanitised = parsed.map((element) => ({
            ...element,
            rotation: Number.isFinite(element.rotation) ? element.rotation : 0,
          }));
          set({ elements: sanitised });
        } catch (error) {
          console.warn('Failed to parse design from code', error);
        } finally {
          set({ isSyncingFromCode: false });
        }
        // Regenerate formatted code to keep indentation consistent
        const refreshed = generateCodeForTarget(get().elements, exportTarget);
        set({ code: refreshed });
      },
      overwriteElements: (elements) => {
        const { exportTarget } = get();
        const code = generateCodeForTarget(elements, exportTarget);
        set({ elements, code });
      },
    }),
    {
      name: 'open-design-editor',
      partialize: (state) => ({
        elements: state.elements,
        exportTarget: state.exportTarget,
        code: state.code,
      }),
    },
  ),
);

export const COMPONENT_PRESETS: ComponentPreset[] = [
  {
    id: 'hero-split',
    name: 'Hero Split',
    description: 'Two column hero with CTA',
    preview: 'Primary landing hero with split layout.',
    elements: [
      {
        id: 'hero-frame',
        type: 'frame',
        left: 80,
        top: 80,
        width: 680,
        height: 360,
        fill: '#121212',
        stroke: '#30363d',
        strokeWidth: 1,
        rotation: 0,
      },
      {
        id: 'hero-title',
        type: 'text',
        left: 120,
        top: 120,
        width: 520,
        height: 60,
        fill: '#ffffff',
        stroke: '#121212',
        strokeWidth: 0,
        rotation: 0,
        text: 'Design in sync with code.',
        fontSize: 32,
        fontFamily: 'Inter, sans-serif',
      },
      {
        id: 'hero-body',
        type: 'text',
        left: 120,
        top: 190,
        width: 320,
        height: 80,
        fill: '#a1a1aa',
        stroke: '#121212',
        strokeWidth: 0,
        rotation: 0,
        text: 'Design visually and handoff semantic React, Tailwind or Vue instantly.',
        fontSize: 16,
        fontFamily: 'Inter, sans-serif',
      },
      {
        id: 'hero-cta',
        type: 'rectangle',
        left: 120,
        top: 300,
        width: 180,
        height: 56,
        fill: '#2563eb',
        stroke: '#2563eb',
        strokeWidth: 0,
        rotation: 0,
        metadata: {
          label: 'Primary CTA',
        },
      },
      {
        id: 'hero-cta-text',
        type: 'text',
        left: 160,
        top: 317,
        width: 120,
        height: 24,
        fill: '#ffffff',
        stroke: '#2563eb',
            strokeWidth: 0,
        rotation: 0,
        text: 'Start designing →',
        fontSize: 16,
        fontFamily: 'Inter, sans-serif',
      },
    ],
  },
  {
    id: 'card-list',
    name: 'Feature Grid',
    description: 'Three-up feature cards',
    preview: 'Balanced grid for product features.',
    elements: Array.from({ length: 3 }).flatMap((_, idx) => {
      const left = 140 + idx * 220;
      return [
        {
          id: `feature-frame-${idx}`,
          type: 'rectangle',
          left,
          top: 120,
          width: 200,
          height: 220,
          fill: '#18181b',
          stroke: '#27272a',
          strokeWidth: 1,
          rotation: 0,
        },
        {
          id: `feature-title-${idx}`,
          type: 'text',
          left: left + 24,
          top: 150,
          width: 160,
          height: 32,
          fill: '#f9fafb',
          stroke: '#18181b',
          strokeWidth: 0,
          rotation: 0,
          text: `Feature ${idx + 1}`,
          fontSize: 18,
          fontFamily: 'Inter, sans-serif',
        },
        {
          id: `feature-body-${idx}`,
          type: 'text',
          left: left + 24,
          top: 190,
          width: 160,
          height: 60,
          fill: '#d4d4d8',
          stroke: '#18181b',
          strokeWidth: 0,
          rotation: 0,
          text: 'Reusable component synced with code export.',
          fontSize: 14,
          fontFamily: 'Inter, sans-serif',
        },
      ];
    }),
  },
  {
    id: 'pricing-spotlight',
    name: 'Pricing Spotlight',
    description: 'Highlighted pricing tier with benefits',
    preview: 'Pricing layout with spotlight plan.',
    elements: [
      {
        id: 'pricing-background',
        type: 'frame',
        left: 100,
        top: 100,
        width: 660,
        height: 360,
        fill: '#0f172a',
        stroke: '#1e293b',
        strokeWidth: 1,
        rotation: 0,
      },
      {
        id: 'pricing-title',
        type: 'text',
        left: 140,
        top: 140,
        width: 420,
        height: 40,
        fill: '#f8fafc',
        stroke: '#0f172a',
        strokeWidth: 0,
        rotation: 0,
        text: 'Flexible plans for design-first teams',
        fontSize: 28,
        fontFamily: 'Inter, sans-serif',
      },
      {
        id: 'pricing-amount',
        type: 'text',
        left: 160,
        top: 220,
        width: 200,
        height: 48,
        fill: '#38bdf8',
        stroke: '#0f172a',
        strokeWidth: 0,
        rotation: 0,
        text: '$49/mo',
        fontSize: 36,
        fontFamily: 'Inter, sans-serif',
      },
      {
        id: 'pricing-benefit-1',
        type: 'text',
        left: 400,
        top: 220,
        width: 320,
        height: 24,
        fill: '#cbd5f5',
        stroke: '#0f172a',
        strokeWidth: 0,
        rotation: 0,
        text: 'Unlimited design-to-code sync',
        fontSize: 16,
        fontFamily: 'Inter, sans-serif',
      },
      {
        id: 'pricing-benefit-2',
        type: 'text',
        left: 400,
        top: 260,
        width: 320,
        height: 24,
        fill: '#cbd5f5',
        stroke: '#0f172a',
        strokeWidth: 0,
        rotation: 0,
        text: 'Component library automation',
        fontSize: 16,
        fontFamily: 'Inter, sans-serif',
      },
    ],
  },
];
