"use client";

import { Activity, Moon, Settings, Sun } from "lucide-react";
import { APP_NAME, APP_TAGLINE } from "@/config/constants";
import type { ThemeMode } from "@/types";
import { SettingsMenu } from "./SettingsMenu";
import { useState } from "react";

interface Props {
  theme: ThemeMode;
  onToggleTheme: () => void;
  lastUpdated: string | null;
  provider: string | null;
}

export function Header({ theme, onToggleTheme, lastUpdated, provider }: Props) {
  const [settingsOpen, setSettingsOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-terminal-border bg-terminal-bg/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-terminal-accent/15 text-terminal-accent">
            <Activity className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-base font-bold tracking-tight text-terminal-fg sm:text-lg">
              {APP_NAME}
            </h1>
            <p className="hidden truncate text-xs text-terminal-muted sm:block">
              {APP_TAGLINE}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {lastUpdated && (
            <div className="hidden text-right text-xs text-terminal-muted md:block">
              <div>
                Updated{" "}
                <span className="font-mono text-terminal-fg/80">
                  {new Date(lastUpdated).toLocaleString("en-IN", {
                    timeZone: "Asia/Kolkata",
                    hour: "2-digit",
                    minute: "2-digit",
                    second: "2-digit",
                    day: "2-digit",
                    month: "short",
                    hour12: false,
                  })}{" "}
                  IST
                </span>
              </div>
              {provider && (
                <div className="text-[10px] uppercase tracking-wider opacity-70">
                  via {provider}
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={onToggleTheme}
            className="btn-icon"
            aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
            title="Toggle theme"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setSettingsOpen((o) => !o)}
              className="btn-icon"
              aria-label="Settings"
              aria-expanded={settingsOpen}
            >
              <Settings className="h-4 w-4" />
            </button>
            {settingsOpen && (
              <SettingsMenu onClose={() => setSettingsOpen(false)} />
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
