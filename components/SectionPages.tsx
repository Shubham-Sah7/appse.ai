"use client";

import React, { useState } from "react";
import { CheckCircle2, KeyRound, Plus, Search, Workflow as WorkflowIcon, X } from "lucide-react";
import { ConnectorIcon } from "@/components/AppIcons";
import { Avatar } from "@/components/Avatar";
import { MobileNavTrigger } from "@/components/Sidebar";
import { CONNECTOR_LABELS } from "@/lib/tag-utils";
import type { ConnectorKey } from "@/types/workflow";

export interface Credential { id: string; app: ConnectorKey; name: string }

export const INITIAL_CREDENTIALS: Credential[] = [
  { id: "c1", app: "sap_b1", name: "SAP B1 Production" },
  { id: "c2", app: "shopify", name: "Shopify India Store" },
  { id: "c3", app: "salesforce", name: "Salesforce Sales Cloud" },
  { id: "c4", app: "netsuite", name: "NetSuite Finance" },
  { id: "c5", app: "stripe", name: "Stripe Payments" },
  { id: "c6", app: "teams", name: "Teams Notifications" },
];

const APPS: ConnectorKey[] = [
  "amazon", "dynamics", "netsuite", "prestashop", "salesforce", "s4hana",
  "sap_b1", "shopify", "slack", "stripe", "teams", "workday", "zoho",
];

const primary =
  "h-9 px-4 rounded-md bg-[#4C5AFF] hover:bg-[#124ACC] text-white text-[13px] font-medium inline-flex items-center justify-center gap-1.5 shrink-0 disabled:opacity-50 disabled:cursor-not-allowed";
const secondary =
  "h-9 px-4 rounded-md border border-[#D1D5DB] bg-white hover:bg-[#F8FAFC] text-[13px] font-medium text-[#0F172A]";

function Page({ title, subtitle, actions, onOpenNav, children }: {
  title: string; subtitle: string; actions?: React.ReactNode; onOpenNav: () => void; children: React.ReactNode;
}) {
  return (
    <div className="flex-1 bg-white px-4 sm:px-7 pt-5 pb-8 max-w-[1320px] w-full mx-auto">
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-5 mb-6 border-b border-[#E5E7EB]">
        <div className="flex items-start gap-2.5">
          <MobileNavTrigger onOpen={onOpenNav} />
          <div>
            <h1 className="text-[22px] font-semibold tracking-tight text-[#0F172A] leading-tight">{title}</h1>
            <p className="text-[12.5px] text-[#475569] mt-0.5">{subtitle}</p>
          </div>
        </div>
        {actions}
      </header>
      {children}
    </div>
  );
}

export function HomePage({ onOpenNav, onCredentials, onWorkflows }: {
  onOpenNav: () => void; onCredentials: () => void; onWorkflows: () => void;
}) {
  const cards = [
    { icon: KeyRound, title: "Ready to connect?", text: "Establish app connections before designing your workflows.", action: "Add Credential", run: onCredentials },
    { icon: WorkflowIcon, title: "Workflow", text: "Design and orchestrate Workflows across your connected apps with ease.", action: "Create a Workflow", run: onWorkflows },
  ];
  return (
    <Page title="Home" subtitle="Explore, integrate and check your integrations" onOpenNav={onOpenNav}>
      <div className="space-y-4">
        {cards.map(({ icon: Icon, ...card }) => (
          <section key={card.title} className="rounded-md border border-[#E2E8F0] px-6 sm:px-8 py-10 flex items-center justify-between gap-6">
            <div>
              <h2 className="text-[20px] font-medium text-[#0F172A]">{card.title}</h2>
              <p className="text-[14px] text-[#6B7280] mt-1 mb-5">{card.text}</p>
              <button type="button" onClick={card.run} className={primary}>{card.action}</button>
            </div>
            <Icon className="hidden sm:block w-16 h-16 text-[#4C5AFF] shrink-0 mr-6" strokeWidth={1.25} aria-hidden />
          </section>
        ))}
      </div>
    </Page>
  );
}

export function CredentialsPage({ onOpenNav, credentials, onAdd, canAdd }: {
  onOpenNav: () => void; credentials: Credential[]; onAdd: (credential: Credential) => void; canAdd: boolean;
}) {
  const [query, setQuery] = useState("");
  const [adding, setAdding] = useState(false);
  const [app, setApp] = useState<ConnectorKey>("shopify");
  const [name, setName] = useState("");
  const search = query.trim().toLowerCase();
  const shown = credentials.filter((c) => `${CONNECTOR_LABELS[c.app]} ${c.name}`.toLowerCase().includes(search));
  const field = "w-full h-9 px-3 text-[13px] bg-white border border-[#DCE2EC] rounded-md text-[#0F172A] placeholder:text-[#6B7280] focus:outline-none focus:border-[#4C5AFF] focus:ring-2 focus:ring-[#4C5AFF]/15";

  return (
    <Page title="Credentials" subtitle="Manage your credentials with a customized experience" onOpenNav={onOpenNav}
      actions={
        <div className="flex items-center gap-2.5">
          <div className="relative flex-1 sm:flex-initial">
            <Search className="w-4 h-4 text-[#475569] absolute left-3 top-2.5" aria-hidden />
            <input value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search credentials"
              placeholder="Search by app or credential name" className={`${field} pl-9 sm:w-[270px]`} />
          </div>
          <button type="button" className={primary} disabled={!canAdd} title={canAdd ? undefined : "Viewers can’t add credentials"} onClick={() => setAdding(true)}>
            <Plus className="w-4 h-4" />Add Credentials
          </button>
        </div>
      }>
      {shown.length === 0 ? (
        <div className="rounded-md border border-[#E2E8F0] py-14 text-center">
          <p className="text-[15px] font-medium">No credentials match “{query.trim()}”</p>
          <button type="button" onClick={() => setQuery("")} className={`${secondary} mt-4`}>Clear search</button>
        </div>
      ) : (
        <ul className="space-y-2.5">
          {shown.map((c) => (
            <li key={c.id} className="flex items-center gap-3.5 rounded-md border border-[#E2E8F0] px-4 py-2.5">
              <ConnectorIcon connector={c.app} />
              <div className="min-w-0 flex-1">
                <p className="text-[14px] font-medium text-[#0F172A] truncate">{CONNECTOR_LABELS[c.app]}</p>
                <p className="text-[12.5px] text-[#6B7280] truncate">{c.name}</p>
              </div>
              <span className="flex items-center gap-1.5 text-[12.5px] text-[#208637]"><CheckCircle2 className="w-4 h-4" />Connected</span>
            </li>
          ))}
        </ul>
      )}
      {adding && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/40" onClick={() => setAdding(false)}
          onKeyDown={(e) => { if (e.key === "Escape") setAdding(false); }}>
          <form role="dialog" aria-modal="true" aria-label="Add credentials" onClick={(e) => e.stopPropagation()}
            onSubmit={(e) => { e.preventDefault(); onAdd({ id: `c-${Date.now()}`, app, name: name.trim() }); setName(""); setAdding(false); }}
            className="w-full max-w-[460px] rounded-lg bg-white p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-[18px] font-medium">Add credentials</h2>
              <button type="button" aria-label="Close" onClick={() => setAdding(false)} className="p-1 text-[#475569] rounded hover:bg-[#F1F5F9]"><X className="w-4 h-4" /></button>
            </div>
            <label className="block text-[13px] font-medium">App
              <select value={app} onChange={(e) => setApp(e.target.value as ConnectorKey)} className={`${field} mt-1.5 font-normal`}>
                {APPS.map((a) => <option key={a} value={a}>{CONNECTOR_LABELS[a]}</option>)}
              </select>
            </label>
            <label className="block text-[13px] font-medium">Credential name
              <input autoFocus value={name} maxLength={50} onChange={(e) => setName(e.target.value)} placeholder="For example, Shopify EU Store" className={`${field} mt-1.5 font-normal`} />
            </label>
            <div className="grid grid-cols-2 gap-3 pt-2">
              <button type="submit" disabled={!name.trim()} className={primary}>Add</button>
              <button type="button" onClick={() => setAdding(false)} className={secondary}>Cancel</button>
            </div>
          </form>
        </div>
      )}
    </Page>
  );
}

const NOTIFICATIONS = [
  { id: "n1", who: "Rohan Verma", text: "tagged Inventory Update with Order-to-Cash", when: "3 hours ago" },
  { id: "n2", who: "Ananya Rao", text: "turned on HR Approval", when: "5 hours ago" },
  { id: "n3", who: "Meera Nair", text: "edited Expense Reimbursement Approval", when: "3 days ago" },
  { id: "n4", who: "Vikram Shetty", text: "turned off Legacy PrestaShop Order Feed", when: "5 days ago" },
];

export function NotificationsPage({ onOpenNav }: { onOpenNav: () => void }) {
  return (
    <Page title="Notifications" subtitle="Get alerts for any update that needs your attention." onOpenNav={onOpenNav}>
      <ul className="rounded-md border border-[#E2E8F0] divide-y divide-[#E2E8F0]">
        {NOTIFICATIONS.map((n) => (
          <li key={n.id} className="flex items-center gap-3 px-4 py-3">
            <Avatar name={n.who} size={32} />
            <p className="min-w-0 flex-1 text-[13.5px] text-[#334155]"><span className="font-medium text-[#0F172A]">{n.who}</span> {n.text}</p>
            <span className="shrink-0 text-[12.5px] text-[#6B7280]">{n.when}</span>
          </li>
        ))}
      </ul>
    </Page>
  );
}
