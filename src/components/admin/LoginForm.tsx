"use client";

import { useActionState } from "react";
import { loginAdminAction, type LoginActionState } from "@/app/admin/actions";

const INITIAL_STATE: LoginActionState = {};

export function LoginForm() {
  const [state, formAction, isPending] = useActionState(
    loginAdminAction,
    INITIAL_STATE
  );

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <label
          htmlFor="admin-password"
          className="text-sm font-semibold text-cream"
        >
          Password dello studio
        </label>
        <input
          id="admin-password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          disabled={isPending}
          placeholder="Inserisci la tua frase segreta"
          className="w-full min-h-[48px] rounded-2xl bg-bg-deep/80 border border-white/25 px-4 py-3 text-base text-cream placeholder:text-moon/70 focus-visible:outline-3 focus-visible:outline-candy-pink focus-visible:outline-offset-2 disabled:opacity-60"
        />
      </div>

      {state.error && (
        <p
          role="alert"
          className="rounded-2xl bg-bg-deep/90 border border-strawberry/70 px-4 py-3 text-sm font-semibold text-cream"
        >
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="gel-button-primary min-h-[48px] rounded-full px-6 py-3 text-base font-bold cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {isPending ? "Controllo in corso…" : "Entra nello studio"}
      </button>
    </form>
  );
}
