"use client";

import { useActionState } from "react";
import { subscribe, unsubscribe } from "@/app/actions/subscription";

const COPY = {
  subscribe: { action: subscribe, idle: "Subscribe", busy: "Subscribing…" },
  unsubscribe: {
    action: unsubscribe,
    idle: "Unsubscribe",
    busy: "Unsubscribing…",
  },
};

export function SubscriptionForm({
  intent,
  variant = "primary",
}: {
  intent: keyof typeof COPY;
  variant?: "primary" | "secondary";
}) {
  const { action, idle, busy } = COPY[intent];
  const [state, formAction, isPending] = useActionState(action, {});

  return (
    <form action={formAction} className="relative">
      <button
        type="submit"
        disabled={isPending}
        className={`btn ${variant === "primary" ? "btn-primary" : "btn-secondary"}`}
      >
        {isPending ? busy : idle}
      </button>
      {state.error && (
        <p
          role="alert"
          className="absolute top-full right-0 z-10 mt-2 w-56 rounded-md border border-red-200 bg-red-50 p-2 text-left text-xs text-red-800"
        >
          {state.error}
        </p>
      )}
    </form>
  );
}
