"use client";

import Image from "next/image";
import React, { useEffect, useRef, useState } from "react";
import {
  ArrowLeftToLine,
  ArrowRightFromLine,
  Bell,
  ChevronDown,
  ChevronRight,
  Crown,
  GitFork,
  HelpCircle,
  KeyRound,
  LayoutGrid,
  Menu,
  MoreVertical,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { Avatar } from "@/components/Avatar";
import type { UserRole } from "@/types/workflow";

export type NavSection = "home" | "credentials" | "workflows" | "notifications";

interface SidebarProps {
  activeNav: NavSection;
  onSelectNav: (nav: NavSection) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  userRole: UserRole;
  onChangeRole: (role: UserRole) => void;
  onResetDemo: () => void;
  onUpgradeClick: () => void;
}

const ROLE_OPTIONS: { role: UserRole; label: string; desc: string }[] = [
  { role: "Admin", label: "Admin", desc: "Full tag & protected workflow control" },
  { role: "Editor", label: "Editor", desc: "Tag standard workflows, no delete/protected" },
  { role: "Viewer", label: "Viewer (Read-only)", desc: "Inspect workflows & filters only" },
];

export function Sidebar({
  activeNav,
  onSelectNav,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  userRole,
  onChangeRole,
  onResetDemo,
  onUpgradeClick,
}: SidebarProps) {
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    }
    if (userMenuOpen) {
      document.addEventListener("mousedown", handleOutside);
      return () => document.removeEventListener("mousedown", handleOutside);
    }
  }, [userMenuOpen]);

  const navItems: {
    id: NavSection;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: "home", label: "Home", icon: LayoutGrid },
    { id: "credentials", label: "Credentials", icon: KeyRound },
    { id: "workflows", label: "Workflows", icon: GitFork },
  ];

  const renderSidebarInner = (isMobile = false) => {
    const isCompact = collapsed && !isMobile;

    return (
      <div className="flex flex-col h-full bg-[#F1F5F9] border-r border-[#E4E8F0] select-none relative">
        {/* Desktop collapse button matching Appse AI screenshot */}
        {!isMobile && (
          <button
            type="button"
            onClick={onToggleCollapse}
            title={isCompact ? "Expand sidebar" : "Collapse sidebar"}
            aria-label={isCompact ? "Expand sidebar" : "Collapse sidebar"}
            className="hidden lg:flex items-center justify-center w-6 h-6 rounded-md bg-white border border-[#DCE2EC] text-[#64748B] hover:text-[#0F172A] hover:border-[#CBD5E1] absolute -right-3 top-9 z-30 transition-colors cursor-pointer"
          >
            {isCompact ? (
              <ArrowRightFromLine className="w-3.5 h-3.5" />
            ) : (
              <ArrowLeftToLine className="w-3.5 h-3.5" />
            )}
          </button>
        )}

        {/* Top Brand Row */}
        <div
          className={`flex items-center ${
            isCompact ? "justify-center px-2" : "justify-between px-4"
          } pt-4 pb-5`}
        >
          <div className="flex items-center gap-2">
            <Image src="/appse-mark.svg" alt="appse ai" width={24} height={24} unoptimized className="shrink-0" />
            {!isCompact && (
              <Image src="/appse-wordmark.svg" alt="" width={84} height={20} unoptimized />
            )}
          </div>
          {isMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              className="p-1 rounded-md text-[#64748B] hover:bg-white"
              aria-label="Close navigation"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Primary Nav */}
        <nav className="px-2.5 space-y-0.5 flex-1" aria-label="Primary navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectNav(item.id);
                  if (isMobile) onCloseMobile();
                }}
                title={isCompact ? item.label : undefined}
                className={`w-full flex items-center ${
                  isCompact ? "justify-center px-2" : "gap-2.5 px-3"
                } h-9 rounded-lg text-[13.5px] transition-colors cursor-pointer ${
                  isActive
                    ? "bg-white border border-[#DCE2EC] text-[#4C5AFF] font-medium "
                    : "border border-transparent text-[#334155] hover:bg-white/60 hover:text-[#0F172A] font-normal"
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? "text-[#4C5AFF]" : "text-[#475569]"
                  }`}
                />
                {!isCompact && <span>{item.label}</span>}
              </button>
            );
          })}

          <div className="my-3 border-t border-[#E4E8F0]" />

          <button
            type="button"
            onClick={() => {
              onSelectNav("notifications");
              if (isMobile) onCloseMobile();
            }}
            title={isCompact ? "Notifications" : undefined}
            className={`w-full flex items-center ${
              isCompact ? "justify-center px-2" : "justify-between px-3"
            } h-9 rounded-lg text-[13.5px] transition-colors cursor-pointer ${
              activeNav === "notifications"
                ? "bg-white border border-[#DCE2EC] text-[#4C5AFF] font-medium "
                : "border border-transparent text-[#334155] hover:bg-white/60 hover:text-[#0F172A]"
            }`}
          >
            <span className="flex items-center gap-2.5">
              <Bell
                className={`w-4 h-4 shrink-0 ${
                  activeNav === "notifications"
                    ? "text-[#4C5AFF]"
                    : "text-[#475569]"
                }`}
              />
              {!isCompact && <span>Notifications</span>}
            </span>
            {!isCompact && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-medium bg-[#E0F2FE] text-[#0284C7] border border-[#BAE6FD]">
                <Sparkles className="w-2.5 h-2.5" />
                New
              </span>
            )}
          </button>
        </nav>

        {/* Bottom Utility + Account Card */}
        <div className="px-2.5 pb-3 space-y-2.5">
          <button
            type="button"
            onClick={() => window.open("https://docs.appse.ai", "_blank", "noopener")}
            title={isCompact ? "Help & support" : undefined}
            className={`w-full flex items-center ${
              isCompact ? "justify-center px-2" : "justify-between px-3"
            } h-8 rounded-lg text-[13px] text-[#334155] hover:bg-white/60 transition-colors cursor-pointer`}
          >
            <span className="flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-[#475569] shrink-0" />
              {!isCompact && <span>Help &amp; support</span>}
            </span>
            {!isCompact && <ChevronRight className="w-3.5 h-3.5 text-[#94A3B8]" />}
          </button>

          {!isCompact ? (
            <div className="relative" ref={menuRef}>
              <div className="bg-white rounded-lg border border-[#E4E8F0] p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <Avatar name="Shubham Sah" size={32} />
                    <div className="min-w-0">
                      <p className="text-[13px] font-semibold text-[#0F172A] truncate leading-tight">
                        Shubham Sah
                      </p>
                      <p className="text-[11.5px] text-[#64748B] truncate mt-0.5">
                        Unscript
                      </p>
                      <div className="mt-1.5 flex items-center gap-1.5 flex-wrap">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10.5px] font-medium border border-[#93C5FD] text-[#2563EB] bg-white leading-none">
                          Free
                        </span>
                        <button
                          type="button"
                          onClick={() => setUserMenuOpen((prev) => !prev)}
                          title="Click to switch preview role (Admin / Editor / Viewer)"
                          className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-medium leading-none border cursor-pointer transition-colors ${
                            userRole === "Viewer"
                              ? "bg-[#FFFBEB] text-[#B45309] border-[#FDE68A] hover:bg-[#FEF3C7]"
                              : userRole === "Editor"
                              ? "bg-[#F0F9FF] text-[#0369A1] border-[#BAE6FD] hover:bg-[#E0F2FE]"
                              : "bg-[#F8FAFC] text-[#475569] border-[#E2E8F0] hover:bg-[#F1F5F9]"
                          }`}
                        >
                          <span>{userRole}</span>
                          <ChevronDown className="w-2.5 h-2.5 opacity-70" />
                        </button>
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setUserMenuOpen((prev) => !prev)}
                    aria-label="Account & prototype settings"
                    title="Switch role or reset demo data"
                    className="p-1 rounded-md text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] cursor-pointer"
                  >
                    <MoreVertical className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Account / Prototype Role Menu */}
              {userMenuOpen && (
                <div className="absolute bottom-full left-0 right-0 mb-2 bg-white rounded-lg border border-[#DCE2EC] shadow-[0_4px_12px_rgba(15,23,42,0.06)] p-1.5 z-40">
                  <div className="px-2 py-1 text-[10.5px] font-semibold text-[#64748B] flex items-center gap-1.5">
                    <ShieldCheck className="w-3 h-3 text-[#4C5AFF]" />
                    View as
                  </div>
                  <div className="space-y-0.5">
                    {ROLE_OPTIONS.map((opt) => (
                      <button
                        key={opt.role}
                        type="button"
                        onClick={() => {
                          onChangeRole(opt.role);
                          setUserMenuOpen(false);
                        }}
                        className={`w-full text-left px-2 py-1.5 rounded-md text-xs transition-colors cursor-pointer ${
                          userRole === opt.role
                            ? "bg-[#EEF2FF] text-[#4C5AFF] font-medium"
                            : "text-[#334155] hover:bg-[#F8FAFC]"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span>{opt.label}</span>
                          {userRole === opt.role && (
                            <span className="w-1.5 h-1.5 rounded-full bg-[#4C5AFF]" />
                          )}
                        </div>
                        <p className="text-[10.5px] text-[#64748B] font-normal mt-0.5">
                          {opt.desc}
                        </p>
                      </button>
                    ))}
                  </div>
                  <div className="my-1 border-t border-[#E4E8F0]" />
                  <button
                    type="button"
                    onClick={() => {
                      onResetDemo();
                      setUserMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-xs text-[#334155] hover:bg-[#F8FAFC] hover:text-[#0F172A] cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-[#64748B]" />
                    Reset demo data
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex justify-center">
              <Avatar name="Shubham Sah" size={32} />
            </div>
          )}

          <button
            type="button"
            onClick={onUpgradeClick}
            title={isCompact ? "Upgrade plan" : undefined}
            className="w-full h-9 rounded-lg bg-[#4C5AFF] hover:bg-[#124ACC] text-white text-[13px] font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <Crown className="w-3.5 h-3.5 shrink-0" />
            {!isCompact && <span>Upgrade</span>}
          </button>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop / Tablet Persistent Sidebar */}
      <aside
        className={`hidden md:block shrink-0 transition-[width] duration-200 ${
          collapsed ? "w-[64px]" : "w-[232px]"
        }`}
      >
        <div className="sticky top-0 h-screen">
          {renderSidebarInner(false)}
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-[#0F172A]/30"
            onClick={onCloseMobile}
          />
          <div className="relative w-[240px] max-w-[80vw] h-full z-10">
            {renderSidebarInner(true)}
          </div>
        </div>
      )}
    </>
  );
}

export function MobileNavTrigger({ onOpen }: { onOpen: () => void }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label="Open navigation menu"
      className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-md border border-[#DCE2EC] bg-white text-[#334155] hover:bg-[#F8FAFC]"
    >
      <Menu className="w-4 h-4" />
    </button>
  );
}
