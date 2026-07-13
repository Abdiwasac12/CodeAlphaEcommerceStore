"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Loader2, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { login } from "@/app/actions/auth";

function redirectMessage(redirectTo?: string): string | null {
  if (!redirectTo) return null;
  if (redirectTo.startsWith("/checkout")) {
    return "Please sign in to continue to checkout.";
  }
  return "Please sign in to continue.";
}

export function LoginForm({ redirectTo }: { redirectTo?: string }) {
  const [state, action, pending] = useActionState(login, undefined);
  const notice = redirectMessage(redirectTo);
  const registerHref = redirectTo
    ? `/register?redirect=${encodeURIComponent(redirectTo)}`
    : "/register";

  return (
    <div className="mx-auto flex w-full max-w-md flex-col px-4 py-16 sm:px-6">
      <div className="mb-8 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">Welcome back</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Sign in to your account to continue.
        </p>
      </div>

      {notice && (
        <div className="mb-4 flex items-center gap-2 rounded-md border border-border bg-muted/40 px-3 py-2.5 text-sm">
          <Lock className="size-4 shrink-0 text-muted-foreground" />
          <span>{notice}</span>
        </div>
      )}

      <form action={action} className="space-y-4">
        {redirectTo && (
          <input type="hidden" name="redirect" value={redirectTo} />
        )}
        {state?.message && (
          <p className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {state.message}
          </p>
        )}
        <div>
          <Label htmlFor="email" className="mb-1.5">
            Email
          </Label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
          />
          {state?.errors?.email && (
            <p className="mt-1 text-xs text-destructive">
              {state.errors.email[0]}
            </p>
          )}
        </div>
        <div>
          <Label htmlFor="password" className="mb-1.5">
            Password
          </Label>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            placeholder="••••••••"
          />
          {state?.errors?.password && (
            <p className="mt-1 text-xs text-destructive">
              {state.errors.password[0]}
            </p>
          )}
        </div>
        <Button type="submit" size="lg" className="w-full" disabled={pending}>
          {pending && <Loader2 className="size-4 animate-spin" />}
          Sign in
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Don&apos;t have an account?{" "}
        <Link
          href={registerHref}
          className="font-medium text-foreground hover:underline"
        >
          Create one
        </Link>
      </p>

      <div className="mt-8 rounded-lg border border-border bg-muted/30 p-4 text-xs text-muted-foreground">
        <p className="font-medium text-foreground">Full Admin Account</p>
        <p className="mt-1">admin@sole.store || Admin@123</p>
      </div>
    </div>
  );
}
