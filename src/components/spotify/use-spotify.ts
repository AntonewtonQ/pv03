"use client";

import { useSyncExternalStore } from "react";
import type { SpotifyTrack } from "./types";

/**
 * Um único polling partilhado (cartão + linha lateral):
 * a cada 30s, pausado quando o separador não está visível.
 * Qualquer erro → `null` → os componentes escondem-se.
 */
interface Snapshot {
  track: SpotifyTrack | null;
  fetchedAt: number;
}

const POLL_MS = 30_000;
let snapshot: Snapshot = { track: null, fetchedAt: 0 };
const listeners = new Set<() => void>();
let timer: number | undefined;
let inFlight = false;

const emit = () => listeners.forEach((listener) => listener());

async function load() {
  if (inFlight) return;
  inFlight = true;
  try {
    const response = await fetch("/api/spotify", { cache: "no-store" });
    const track = response.ok ? ((await response.json()) as SpotifyTrack | null) : null;
    snapshot = { track: track && track.title ? track : null, fetchedAt: Date.now() };
  } catch {
    snapshot = { track: null, fetchedAt: Date.now() };
  } finally {
    inFlight = false;
    emit();
  }
}

function schedule() {
  window.clearInterval(timer);
  timer = undefined;
  if (document.visibilityState !== "visible") return;
  if (Date.now() - snapshot.fetchedAt >= POLL_MS) void load();
  timer = window.setInterval(load, POLL_MS);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) {
    document.addEventListener("visibilitychange", schedule);
    schedule();
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      document.removeEventListener("visibilitychange", schedule);
      window.clearInterval(timer);
      timer = undefined;
    }
  };
}

const getSnapshot = () => snapshot;
const serverSnapshot: Snapshot = { track: null, fetchedAt: 0 };
const getServerSnapshot = () => serverSnapshot;

export function useSpotify() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
