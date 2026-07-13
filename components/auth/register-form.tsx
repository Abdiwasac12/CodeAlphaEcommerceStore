"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Loader2, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { register as registerAction } from "@/app/actions/auth";

export function RegisterForm({ redirectTo }: { redirectTo?: string }) {
  const [state, action, pending] = useActionState(registerAction, undefined);
  const loginHref = redirectTo
    ? `/login?redirect=${encodeURIComponent(redirectTo)}`
    : "/login";

  return (
    <div className="mx-auto flex w-full max-w-md flex-col px-4 py-16 sm:px-6">
      <div className="mb-8 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">
          Create your account
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Join to check out faster and track your orders.
        </p>
      </div>

      {redirectTo?.startsWith("/checkout") && (
        <div className="mb-4 flex items-center gap-2 rounded-md border border-border bg-muted/40 px-3 py-2.5 text-sm">
          <Lock className="size-4 shrink-0 text-muted-foreground" />
          <span>Create an account to complete your checkout.</span>
        </div>
      )}

      <form action={action} className="space-y-4">
        {redirectTo && <input type="hidden" name="redirect" value={redirectTo} />}
        {state?.message && (
          <p className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {state.message}
          </p>
        )}
        <div>
          <Label htmlFor="name" className="mb-1.5">
            Full name
          </Label>
          <Input id="name" name="name" autoComplete="name" placeholder="Jane Doe" />
          {state?.errors?.name && (
            <p className="mt-1 text-xs text-destructive">{state.errors.name[0]}</p>
          )}
        </div>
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
            autoComplete="new-password"
            placeholder="At least 8 characters"
          />
          {state?.errors?.password && (
            <p className="mt-1 text-xs text-destructive">
              {state.errors.password[0]}
            </p>
          )}
        </div>
        <div>
          <Label htmlFor="confirmPassword" className="mb-1.5">
            Confirm password
          </Label>
          <Input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            placeholder="Re-enter your password"
          />
          {state?.errors?.confirmPassword && (
            <p className="mt-1 text-xs text-destructive">
              {state.errors.confirmPassword[0]}
            </p>
          )}
        </div>
        <Button type="submit" size="lg" className="w-full" disabled={pending}>
          {pending && <Loader2 className="size-4 animate-spin" />}
          Create account
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link
          href={loginHref}
          className="font-medium text-foreground hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
