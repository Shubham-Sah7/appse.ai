"use client";

import React, { useState } from "react";
import {
  CredentialsPage,
  HomePage,
  INITIAL_CREDENTIALS,
  NotificationsPage,
} from "@/components/SectionPages";
import { type NavSection, Sidebar } from "@/components/Sidebar";
import { WorkflowsWorkspace } from "@/components/WorkflowsWorkspace";
import { resetWorkspaceState } from "@/lib/workspace-store";
import type { UserRole } from "@/types/workflow";

export function AppShell() {
  const [activeNav, setActiveNav] = useState<NavSection>("workflows");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userRole, setUserRole] = useState<UserRole>("Admin");
  const [credentials, setCredentials] = useState(INITIAL_CREDENTIALS);
  const [startCreating, setStartCreating] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);
  const [upgradeNotice, setUpgradeNotice] = useState(false);

  const handleResetDemo = () => {
    resetWorkspaceState();
    setResetSignal((n) => n + 1);
  };

  return (
    <div className="min-h-screen flex bg-white text-[#0F172A]">
      <Sidebar
        activeNav={activeNav}
        onSelectNav={(nav) => {
          setStartCreating(false);
          setActiveNav(nav);
        }}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        userRole={userRole}
        onChangeRole={setUserRole}
        onResetDemo={handleResetDemo}
        onUpgradeClick={() => setUpgradeNotice(true)}
      />

      <main className="flex-1 flex flex-col min-w-0">
        {activeNav === "workflows" ? (
          <WorkflowsWorkspace
            key={resetSignal}
            userRole={userRole}
            wasReset={resetSignal > 0}
            startCreating={startCreating}
            onOpenMobileSidebar={() => setMobileOpen(true)}
            onUpgradeClick={() => setUpgradeNotice(true)}
          />
        ) : activeNav === "home" ? (
          <HomePage
            onOpenNav={() => setMobileOpen(true)}
            onCredentials={() => setActiveNav("credentials")}
            onWorkflows={() => {
              setStartCreating(userRole !== "Viewer");
              setActiveNav("workflows");
            }}
          />
        ) : activeNav === "notifications" ? (
          <NotificationsPage onOpenNav={() => setMobileOpen(true)} />
        ) : (
          <CredentialsPage
            credentials={credentials}
            canAdd={userRole !== "Viewer"}
            onAdd={(c) => setCredentials((prev) => [c, ...prev])}
            onOpenNav={() => setMobileOpen(true)}
          />
        )}
      </main>

      {upgradeNotice && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/40"
          onClick={() => setUpgradeNotice(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Upgrade your plan"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[400px] bg-white rounded-lg border border-[#DCE2EC] shadow-[0_4px_12px_rgba(15,23,42,0.06)] p-5 space-y-3"
          >
            <h2 className="text-[18px] font-medium text-[#0F172A]">Upgrade your plan</h2>
            <p className="text-[14px] leading-6 text-[#6B7280]">
              Unscript is on the Free plan. Visit appse.ai to see the available plans.
            </p>
            <div className="grid grid-cols-2 gap-3 pt-3">
              <a href="https://appse.ai" target="_blank" rel="noreferrer" className="h-9 rounded bg-[#4C5AFF] hover:bg-[#124ACC] text-white text-[13px] font-medium inline-flex items-center justify-center">
                View plans
              </a>
              <button type="button" onClick={() => setUpgradeNotice(false)} className="h-9 rounded border border-[#D1D5DB] bg-white hover:bg-[#F8FAFC] text-[13px] font-medium">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
