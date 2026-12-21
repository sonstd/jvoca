"use client";

import { useCallback, useEffect, useState } from "react";

const pendingSaves = new Set<Promise<unknown>>();

async function send<T>(
  method: string,
  url: string,
  body?: unknown,
  keepalive = false,
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, {
      method,
      keepalive,
      cache: "no-store",
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new Error("서버에 연결하지 못했습니다.");
  }
  // The session expired. A full page load also drops the previous user's state.
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
  if (response.status === 401) window.location.assign("/login");
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.message ?? "요청을 처리하지 못했습니다.");
  return data;
}

/** Waits for in-flight progress saves first, so the response includes them. */
export async function request<T>(method: string, url: string): Promise<T> {
  await Promise.allSettled([...pendingSaves]);
  return send<T>(method, url);
}

/** Saves progress. The request outlives the page if the tab is closed. */
export function save<T>(method: string, url: string, body: unknown): Promise<T> {
  const promise = send<T>(method, url, body, true);
  pendingSaves.add(promise);
  const done = () => pendingSaves.delete(promise);
  promise.then(done, done);
  return promise;
}

type State<T> = { key: string; version: number; data?: T; error?: string };

/**
 * Loads from the API whenever the page is shown, including when Next.js
 * reveals a preserved page after a back navigation. GET data stays visible
 * while it refreshes. POST opens a session that must always start from the
 * server's state, so the old one is dropped when the page is hidden.
 */
export function useResource<T>(method: "GET" | "POST", url: string) {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<State<T>>({ key: url, version: 0 });

  const setData = useCallback(
    (data: T) =>
      setState((prev) => ({ key: url, version: prev.version + 1, data })),
    [url],
  );

  useEffect(() => {
    let active = true;
    request<T>(method, url).then(
      (data) => active && setData(data),
      (error: Error) =>
        active &&
        setState((prev) => ({
          key: url,
          version: prev.version,
          error: error.message,
        })),
    );
    return () => {
      active = false;
      if (method === "POST") {
        setState((prev) => ({ key: url, version: prev.version }));
      }
    };
  }, [method, url, attempt, setData]);

  const current = state.key === url ? state : undefined;
  return {
    data: current?.data,
    error: current?.error,
    /** Changes with every new response; use as a key to reset local state. */
    version: state.version,
    setData,
    retry: () => {
      setState((prev) => ({ key: url, version: prev.version }));
      setAttempt((n) => n + 1);
    },
  };
}
