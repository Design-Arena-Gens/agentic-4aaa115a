'use client';

import { useEffect, useMemo, useRef } from 'react';
import {
  Canvas as FabricCanvas,
  Circle,
  Rect,
  Textbox,
  type FabricObject,
  type TPointerEventInfo,
} from 'fabric';
import clsx from 'clsx';
import { nanoid } from 'nanoid';
import {
  useEditorStore,
  CanvasElement,
  CanvasTool,
} from '@/store/editor';

const CANVAS_WIDTH = 1280;
const CANVAS_HEIGHT = 720;

type FabricObjectWithId = FabricObject & {
  objectId?: string;
  metadata?: Record<string, string>;
  _creating?: boolean;
};

const getObjectType = (object: FabricObjectWithId): CanvasElement['type'] => {
  if (object instanceof Textbox) return 'text';
  if (object instanceof Circle) return 'ellipse';
  if (object.metadata?.componentType === 'frame') return 'frame';
  return 'rectangle';
};

const toCanvasElement = (object: FabricObjectWithId): CanvasElement => {
  const bounds = object.getBoundingRect();
  const type = getObjectType(object);
  const fill = (object.fill as string | undefined) ?? '#1f2937';
  const stroke = (object.stroke as string | undefined) ?? fill;
  const strokeWidth = (object.strokeWidth as number | undefined) ?? 0;
  const rotation = object.angle ?? 0;

  return {
    id: object.objectId ?? nanoid(),
    type,
    left: bounds.left,
    top: bounds.top,
    width: bounds.width,
    height: bounds.height,
    fill,
    stroke,
    strokeWidth,
    rotation,
    text: object instanceof Textbox ? object.text ?? '' : undefined,
    fontSize: object instanceof Textbox ? object.fontSize ?? 16 : undefined,
    fontFamily: object instanceof Textbox ? object.fontFamily ?? 'Inter, sans-serif' : undefined,
    metadata: object.metadata,
  };
};

const createFabricObject = (element: CanvasElement): FabricObjectWithId => {
  const common = {
    left: element.left,
    top: element.top,
    angle: element.rotation,
    fill: element.type === 'text' ? element.fill || '#ffffff' : element.fill,
    stroke: element.stroke,
    strokeWidth: element.strokeWidth,
    objectCaching: false,
  };

  let instance: FabricObjectWithId;

  switch (element.type) {
    case 'ellipse':
      instance = new Circle({
        ...common,
        radius: Math.max(element.width, element.height) / 2,
        originX: 'center',
        originY: 'center',
      }) as FabricObjectWithId;
      break;
    case 'text':
      instance = new Textbox(element.text ?? 'New text', {
        ...common,
        width: element.width,
        height: element.height,
        fontSize: element.fontSize ?? 18,
        fontFamily: element.fontFamily ?? 'Inter, sans-serif',
        editable: true,
        lockUniScaling: true,
      }) as FabricObjectWithId;
      break;
    case 'frame':
      instance = new Rect({
        ...common,
        width: element.width,
        height: element.height,
        fill: element.fill,
        stroke: element.stroke || '#1e293b',
        strokeDashArray: [6, 4],
        rx: 12,
        ry: 12,
      }) as FabricObjectWithId;
      break;
    default:
      instance = new Rect({
        ...common,
        width: element.width,
        height: element.height,
        rx: 12,
        ry: 12,
      }) as FabricObjectWithId;
      break;
  }

  instance.objectId = element.id;
  if (element.metadata) {
    instance.metadata = element.metadata;
  }
  return instance;
};

const DEFAULTS: Record<CanvasTool, Partial<CanvasElement>> = {
  select: {},
  rectangle: {
    width: 180,
    height: 120,
    fill: '#1d4ed8',
    stroke: '#1d4ed8',
    strokeWidth: 0,
  },
  ellipse: {
    width: 160,
    height: 160,
    fill: '#22d3ee',
    stroke: '#0f172a',
    strokeWidth: 0,
  },
  text: {
    width: 220,
    height: 40,
    fill: '#f8fafc',
    stroke: '#0f172a',
    strokeWidth: 0,
    text: 'Double-click to edit',
    fontSize: 18,
    fontFamily: 'Inter, sans-serif',
  },
  frame: {
    width: 600,
    height: 400,
    fill: '#0f172a',
    stroke: '#1e293b',
    strokeWidth: 1,
    metadata: {
      componentType: 'frame',
    },
  },
};

const useToolBadge = () => {
  const tool = useEditorStore((state) => state.tool);
  const toolLabel = useMemo(() => {
    if (tool === 'select') return 'Select (V)';
    if (tool === 'rectangle') return 'Rectangle (R)';
    if (tool === 'ellipse') return 'Ellipse (O)';
    if (tool === 'text') return 'Text (T)';
    if (tool === 'frame') return 'Frame (F)';
    return tool;
  }, [tool]);

  return toolLabel;
};

export const CanvasEditor = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fabricRef = useRef<FabricCanvas | null>(null);
  const toolRef = useRef<CanvasTool>('select');

  const {
    elements,
    tool,
    zoom,
    syncFromCanvas,
    overwriteElements,
    isSyncingFromCode,
    setSelectedElement,
  } = useEditorStore((state) => ({
    elements: state.elements,
    tool: state.tool,
    zoom: state.zoom,
    syncFromCanvas: state.syncFromCanvas,
    overwriteElements: state.overwriteElements,
    isSyncingFromCode: state.isSyncingFromCode,
    setSelectedElement: state.setSelectedElement,
  }));

  useEffect(() => {
    toolRef.current = tool;
  }, [tool]);

  useEffect(() => {
    if (!canvasRef.current) return;

    const canvas = new FabricCanvas(canvasRef.current, {
      backgroundColor: '#06090f',
      selection: true,
      preserveObjectStacking: true,
      hoverCursor: 'pointer',
    });

    canvas.setDimensions({ width: CANVAS_WIDTH, height: CANVAS_HEIGHT });

    const updateDesign = () => {
      const serialised = canvas
        .getObjects()
        .map((object) => toCanvasElement(object as FabricObjectWithId));
      syncFromCanvas(serialised);
    };

    const debouncedUpdate = debounce(updateDesign, 240);

    canvas.on('object:added', (event) => {
      const target = (event as { target?: FabricObjectWithId }).target;
      if (target?._creating) return;
      debouncedUpdate();
    });
    canvas.on('object:modified', () => debouncedUpdate());
    canvas.on('object:removed', () => debouncedUpdate());
    canvas.on('selection:created', (event) => {
      const first = (event as { selected?: FabricObjectWithId[] }).selected?.[0];
      setSelectedElement(first?.objectId);
    });
    canvas.on('selection:updated', (event) => {
      const first = (event as { selected?: FabricObjectWithId[] }).selected?.[0];
      setSelectedElement(first?.objectId);
    });
    canvas.on('selection:cleared', () => {
      setSelectedElement(undefined);
    });

    const handleMouseDown = (event: TPointerEventInfo) => {
      const activeTool = toolRef.current;
      if (activeTool === 'select') return;

      const pointer = canvas.getPointer(event.e);
      const defaults = DEFAULTS[activeTool];
      const id = nanoid();

      const newElement: CanvasElement = {
        id,
        type: activeTool === 'ellipse' ? 'ellipse' : activeTool === 'frame' ? 'frame' : activeTool === 'text' ? 'text' : 'rectangle',
        left: pointer.x - (defaults.width ?? 120) / 2,
        top: pointer.y - (defaults.height ?? 80) / 2,
        width: defaults.width ?? 120,
        height: defaults.height ?? 80,
        fill: defaults.fill ?? '#1d4ed8',
        stroke: defaults.stroke ?? defaults.fill ?? '#1d4ed8',
        strokeWidth: defaults.strokeWidth ?? 0,
        rotation: 0,
        text: defaults.text,
        fontSize: defaults.fontSize,
        fontFamily: defaults.fontFamily,
        metadata: defaults.metadata,
      };

      const instance = createFabricObject(newElement);
      instance._creating = true;
      canvas.add(instance);
      canvas.setActiveObject(instance as FabricObject);
      canvas.centerObject(instance as FabricObject);
      instance._creating = false;

      debouncedUpdate();
    };

    canvas.on('mouse:down', handleMouseDown);

    fabricRef.current = canvas;

    return () => {
      canvas.dispose();
      fabricRef.current = null;
    };
  }, [syncFromCanvas, setSelectedElement, overwriteElements]);

  useEffect(() => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    canvas.setZoom(zoom);
    canvas.requestRenderAll();
  }, [zoom]);

  useEffect(() => {
    const canvas = fabricRef.current;
    if (!canvas || isSyncingFromCode) return;

    const currentObjects = canvas.getObjects() as FabricObjectWithId[];
    const currentIds = new Set(currentObjects.map((object) => object.objectId));
    const nextIds = new Set(elements.map((element) => element.id));

    currentObjects.forEach((object) => {
      if (!object.objectId) return;
      if (!nextIds.has(object.objectId)) {
        canvas.remove(object as FabricObject);
      }
    });

    elements.forEach((element) => {
      if (!currentIds.has(element.id)) {
        const instance = createFabricObject(element);
        canvas.add(instance);
      }
    });

    const updated = canvas.getObjects() as FabricObjectWithId[];
    updated.forEach((object) => {
      const found = elements.find((element) => element.id === object.objectId);
      if (!found) return;

      object.set({
        left: found.left,
        top: found.top,
        angle: found.rotation,
        stroke: found.stroke,
        strokeWidth: found.strokeWidth,
      });

      if (object instanceof Rect) {
        object.set({
          width: found.width,
          height: found.height,
          fill: found.fill,
        });
      }
      if (object instanceof Circle) {
        object.set({
          radius: Math.max(found.width, found.height) / 2,
          fill: found.fill,
        });
      }
      if (object instanceof Textbox) {
        object.set({
          width: found.width,
          height: found.height,
          fill: found.fill,
          fontSize: found.fontSize,
          fontFamily: found.fontFamily,
          text: found.text ?? '',
        });
      }

      object.setCoords();
    });

    canvas.requestRenderAll();
  }, [elements, isSyncingFromCode]);

  useEffect(() => {
    if (elements.length || !fabricRef.current) return;

    const defaultElements: CanvasElement[] = [
      {
        id: nanoid(),
        type: 'frame',
        left: 320,
        top: 140,
        width: 640,
        height: 420,
        fill: '#0f172a',
        stroke: '#1e293b',
        strokeWidth: 1,
        rotation: 0,
        metadata: { componentType: 'frame' },
      },
      {
        id: nanoid(),
        type: 'text',
        left: 360,
        top: 180,
        width: 560,
        height: 60,
        fill: '#f8fafc',
        stroke: '#0f172a',
        strokeWidth: 0,
        rotation: 0,
        text: 'Open Design IDE',
        fontSize: 42,
        fontFamily: 'Inter, sans-serif',
      },
      {
        id: nanoid(),
        type: 'text',
        left: 360,
        top: 254,
        width: 480,
        height: 80,
        fill: '#94a3b8',
        stroke: '#0f172a',
        strokeWidth: 0,
        rotation: 0,
        text: 'Visual-first canvas with 1:1 code sync across React, Tailwind, Vue, and HTML.',
        fontSize: 20,
        fontFamily: 'Inter, sans-serif',
      },
      {
        id: nanoid(),
        type: 'rectangle',
        left: 360,
        top: 360,
        width: 200,
        height: 56,
        fill: '#2563eb',
        stroke: '#2563eb',
        strokeWidth: 0,
        rotation: 0,
        metadata: { label: 'cta' },
      },
      {
        id: nanoid(),
        type: 'text',
        left: 408,
        top: 375,
        width: 160,
        height: 28,
        fill: '#ffffff',
        stroke: '#2563eb',
        strokeWidth: 0,
        rotation: 0,
        text: 'Generate React Code',
        fontSize: 18,
        fontFamily: 'Inter, sans-serif',
      },
    ];

    overwriteElements(defaultElements);
  }, [elements.length, overwriteElements]);

  const toolBadge = useToolBadge();

  return (
    <div className="relative flex h-full flex-1 flex-col overflow-hidden rounded-2xl border border-[#1f2937] bg-[#0b1120]">
      <header className="flex h-12 items-center justify-between border-b border-[#122645] bg-[#101c2f] px-4 text-xs uppercase tracking-widest text-[#5b7aa6]">
        <span>Penpot Canvas</span>
        <span className="rounded-full bg-[#112e52] px-3 py-1 text-[10px] font-semibold text-[#8cc0ff]">
          {toolBadge}
        </span>
      </header>
      <div className="relative flex-1 overflow-auto bg-[#06090f]">
        <div
          className={clsx(
            'relative mx-auto my-8 flex items-center justify-center rounded-[28px] bg-[#050a13] ring-1 ring-[#102341]',
            'shadow-[0_0_0_1px_rgba(51,65,85,0.35),0_40px_120px_-45px_rgba(15,23,42,0.9)]',
          )}
          style={{
            width: CANVAS_WIDTH + 64,
            height: CANVAS_HEIGHT + 64,
          }}
        >
          <canvas
            ref={canvasRef}
            width={CANVAS_WIDTH}
            height={CANVAS_HEIGHT}
            className="rounded-2xl bg-[#020512]"
          />
        </div>
      </div>
      <footer className="flex h-10 items-center justify-between border-t border-[#122645] bg-[#101c2f] px-4 text-xs text-[#7f93b3]">
        <span>Real-time sync active</span>
        <span>
          Canvas {CANVAS_WIDTH}×{CANVAS_HEIGHT}
        </span>
      </footer>
    </div>
  );
};

const debounce = <Args extends unknown[]>(
  fn: (...args: Args) => void,
  delay: number,
) => {
  let handle: ReturnType<typeof setTimeout> | undefined;
  return (...args: Args) => {
    if (handle) clearTimeout(handle);
    handle = setTimeout(() => {
      fn(...args);
    }, delay);
  };
};
