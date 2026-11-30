"use client";

import { useSyncExternalStore } from "react";

type StorageArea = "local" | "session";

const changeEvent = "stolos-storage-change";

const area = (kind: StorageArea) => (kind === "local" ? window.localStorage : window.sessionStorage);

const subscribeToStorage = (onChange: () => void) => {
  window.addEventListener("storage", onChange);
  window.addEventListener(changeEvent, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(changeEvent, onChange);
  };
};

const subscribeToClock = (onTick: () => void) => {
  const id = window.setInterval(onTick, 1000);
  const unsubscribe = subscribeToStorage(onTick);
  return () => {
    window.clearInterval(id);
    unsubscribe();
  };
};

export const writeStoredValue = (kind: StorageArea, key: string, value: string | null) => {
  if (value === null) area(kind).removeItem(key);
  else area(kind).setItem(key, value);
  window.dispatchEvent(new Event(changeEvent));
};

/** `undefined` until the component runs in the browser, then the stored value (or `null`). */
export const useStoredValue = (kind: StorageArea, key: string) =>
  useSyncExternalStore<string | null | undefined>(
    subscribeToStorage,
    () => area(kind).getItem(key),
    () => undefined,
  );

export const remainingCooldown = (key: string, durationSeconds: number) => {
  const startedAt = Number(window.localStorage.getItem(key) ?? "");
  if (!Number.isFinite(startedAt) || startedAt === 0) return 0;
  return Math.max(0, Math.ceil((startedAt + durationSeconds * 1000 - Date.now()) / 1000));
};

/** Starts a cooldown, or aligns it with the server's `X-Retry-After` when `remainingSeconds` is given. */
export const startCooldown = (key: string, durationSeconds: number, remainingSeconds = durationSeconds) => {
  const elapsed = Math.max(0, durationSeconds - remainingSeconds);
  writeStoredValue("local", key, String(Date.now() - elapsed * 1000));
};

/** Seconds left on a cooldown stored in localStorage, so it survives page reloads. */
export const useCooldown = (key: string | null, durationSeconds: number) =>
  useSyncExternalStore(
    subscribeToClock,
    () => (key ? remainingCooldown(key, durationSeconds) : 0),
    () => 0,
  );

const subscribeNever = () => () => {};

export const useLocationHref = () =>
  useSyncExternalStore(
    subscribeNever,
    () => window.location.href,
    () => "",
  );
