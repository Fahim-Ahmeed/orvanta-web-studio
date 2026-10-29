"use client";

import { useState } from "react";
import type { ContactWidgetSettings } from "@/lib/types";
import { FaWhatsapp, FaFacebookMessenger } from "react-icons/fa";
import {
  FiPhone,
  FiMail,
  FiExternalLink,
  FiMessageCircle,
  FiX,
} from "react-icons/fi";
interface FloatingContactWidgetProps {
  settings?: ContactWidgetSettings | null;
}

function getContactHref(type: string, target: string): string {
  const value = target.trim();

  if (!value) return "#";

  switch (type) {
    case "whatsapp": {
      if (value.startsWith("https://")) return value;

      const phone = value.replace(/[^\d]/g, "");
      return phone ? `https://wa.me/${phone}` : "#";
    }

    case "phone":
      return value.startsWith("tel:") ? value : `tel:${value}`;

    case "email":
      return value.startsWith("mailto:") ? value : `mailto:${value}`;

    default:
      return value;
  }
}

function getContactIcon(type: string) {
  switch (type) {
    case "whatsapp":
      return <FaWhatsapp className="h-5 w-5" />;

    case "messenger":
      return <FaFacebookMessenger className="h-5 w-5" />;

    case "phone":
      return <FiPhone className="h-5 w-5" />;

    case "email":
      return <FiMail className="h-5 w-5" />;

    default:
      return <FiExternalLink className="h-5 w-5" />;
  }
}

export function FloatingContactWidget({
  settings,
}: FloatingContactWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);

  if (!settings || !Array.isArray(settings.items)) {
    return null;
  }

  const items = settings.items
    .filter((item) => item.visible && item.target.trim())
    .sort((a, b) => a.displayOrder - b.displayOrder);

  if (!settings.enabled || items.length === 0) return null;
  const isLeft = settings.position === "bottom-left";

  return (
    <div
      className={`fixed bottom-5 z-50 flex flex-col gap-3 ${
        isLeft ? "left-5 items-start" : "right-5 items-end"
      }`}
    >
      {isOpen && (
        <div
          className="flex min-w-52 flex-col gap-2 rounded-2xl border p-3 shadow-xl"
          style={{
            background: "var(--site-background, #fff)",
            borderColor: "var(--site-border, #e2e8f0)",
            color: "var(--site-foreground, #0f172a)",
          }}
        >
          <p className="px-2 pb-1 text-sm font-semibold">{settings.title}</p>

          {items.map((item) => (
            <a
              key={item.id}
              href={getContactHref(item.type, item.target)}
              target={
                item.type === "phone" || item.type === "email"
                  ? undefined
                  : "_blank"
              }
              rel="noopener noreferrer"
              className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition-opacity hover:opacity-70"
            >
              <span
                aria-hidden="true"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
                style={{
                  background: "var(--site-surface, #f8fafc)",
                  color:
                    item.type === "whatsapp"
                      ? "#25D366"
                      : item.type === "messenger"
                        ? "#0084FF"
                        : "var(--site-primary, #4f46e5)",
                }}
              >
                {getContactIcon(item.type)}
              </span>
              <span>{item.label}</span>
            </a>
          ))}
        </div>
      )}

      <button
        type="button"
        aria-label={isOpen ? "Close contact options" : "Open contact options"}
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
        className="flex h-14 w-14 items-center justify-center rounded-full text-2xl font-semibold text-white shadow-lg transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-4"
        style={{ background: "var(--site-primary, #4f46e5)" }}
      >
        {isOpen ? (
          <FiX className="h-6 w-6" />
        ) : (
          <FiMessageCircle className="h-6 w-6" />
        )}
      </button>
    </div>
  );
}
