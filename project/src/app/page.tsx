'use client';

import { ActivityBar } from '@/components/ActivityBar';
import { CanvasEditor } from '@/components/CanvasEditor';
import { CodePanel } from '@/components/CodePanel';
import { ToolSidebar } from '@/components/ToolSidebar';
import { TopBar } from '@/components/TopBar';

const Home = () => {
  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#05070d] text-[#e2e8f0]">
      <ActivityBar />
      <ToolSidebar />
      <div className="flex h-full flex-1 flex-col">
        <TopBar />
        <div className="flex flex-1 gap-4 overflow-hidden p-4">
          <CanvasEditor />
          <CodePanel />
        </div>
      </div>
    </div>
  );
};

export default Home;
