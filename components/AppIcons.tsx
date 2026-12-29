"use client";

import React from "react";
import Image from "next/image";
import { Clock, Webhook } from "lucide-react";
import type { ConnectorKey } from "@/types/workflow";
import { CONNECTOR_LABELS } from "@/lib/tag-utils";

export function AppsConnectMark({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M7.2 18H17.1C19.5 18 21.5 16.1 21.5 13.7C21.5 11.5 19.8 9.7 17.7 9.5C16.9 6.6 14.3 4.5 11.2 4.5C7.6 4.5 4.7 7.3 4.5 10.8C2.8 11.4 1.5 13 1.5 14.9C1.5 16.6 2.9 18 4.6 18H7.2Z"
        fill="#2563EB"
      />
      <path
        d="M9.5 13.2C9.5 11.9 10.5 10.9 11.8 10.9C13.1 10.9 14.1 11.9 14.1 13.2C14.1 14.5 13.1 15.5 11.8 15.5"
        stroke="white"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function ConnectorIcon({
  connector,
  size = "md",
}: {
  connector: ConnectorKey;
  size?: "sm" | "md";
}) {
  const dim = size === "sm" ? "w-7 h-7" : "w-8 h-8";
  const label = CONNECTOR_LABELS[connector];

  if (connector === "blank") {
    return (
      <div
        title="Workflow node"
        className={`${dim} rounded-[7px] border border-[#E4E8F0] bg-[#F1F5F9] shrink-0`}
      />
    );
  }

  return (
    <div
      title={label}
      className={`${dim} rounded-[7px] border border-[#D1D5DB] bg-white flex items-center justify-center shrink-0 `}
    >
      {renderConnectorGlyph(connector)}
    </div>
  );
}

const LOGOS: Partial<Record<ConnectorKey, string>> = {
  shopify: "shopify", sap_b1: "sap", s4hana: "sap", salesforce: "salesforce", netsuite: "netsuite",
  workday: "workday", teams: "teams", stripe: "stripe", dynamics: "dynamics", amazon: "amazon",
  prestashop: "prestashop", slack: "slack", zoho: "zoho",
};

function renderConnectorGlyph(connector: ConnectorKey) {
  if (connector === "webhook") return <Webhook className="w-4 h-4 text-[#475569]" />;
  if (connector === "schedule") return <Clock className="w-4 h-4 text-[#475569]" />;
  return (
    <Image src={`/apps/${LOGOS[connector]}.svg`} alt={CONNECTOR_LABELS[connector]} width={24} height={24}
      unoptimized className="w-[70%] h-[70%] object-contain" />
  );
}
