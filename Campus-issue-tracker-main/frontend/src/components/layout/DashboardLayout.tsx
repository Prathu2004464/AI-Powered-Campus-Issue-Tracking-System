
import { useState } from "react";
import type { ReactNode } from "react";

import Navbar from "./Navbar";
import Sidebar from "./Sidebar";

interface DashboardLayoutProps {
  children: ReactNode;
}

export default function DashboardLayout({
  children,
}: DashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] =
    useState(false);

  const [collapsed, setCollapsed] =
    useState(false);

  return (
    <div className="ct-shell min-h-screen">

      {/* Global navigation */}

      <Navbar
        onMenuToggle={() =>
          setSidebarOpen((previous) => !previous)
        }
      />

      {/* Application workspace */}

      <div className="flex min-h-[calc(100dvh-56px)]">

        <Sidebar
          open={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          collapsed={collapsed}
          onCollapse={() =>
            setCollapsed((previous) => !previous)
          }
        />

        {/* Main content */}

        <main
          id="main-content"
          className="min-w-0 flex-1"
          style={{
            background: "var(--ct-background)",
          }}
        >

          <div className="mx-auto w-full max-w-[1600px] p-4 md:p-6 lg:p-8">
            {children}
          </div>

        </main>

      </div>

    </div>
  );
}
