"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { getLocalizedUrl } from "intlayer";
import { useIntlayer, useLocale } from "next-intlayer";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { AuthShell } from "@/components/auth/auth-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

type Tab = "signIn" | "signUp";

type ServerError =
  | { key: "invalidCredentials" }
  | { key: "userExists" }
  | { key: "unknown" }
  | { key: "tooManyRequests"; retryAfter: string };

const signInSchema = z.object({
  email: z.email("invalidEmail"),
  password: z.string().min(1, "passwordRequired"),
  confirmPassword: z.string().optional(),
});

const signUpSchema = z
  .object({
    email: z.email("invalidEmail"),
    password: z.string().min(8, "passwordTooShort"),
    confirmPassword: z.string().min(1, "passwordRequired"),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: "passwordMismatch",
    path: ["confirmPassword"],
  });

const fieldClass =
  "h-[49px] rounded-s border border-white/40 bg-white/5 px-l hover:border-white/60 focus-within:border-white/60";
const fieldInputClass = "h-full text-sx text-white/80 placeholder:text-white/80";

export default function LoginPage() {
  const content = useIntlayer("login");
  const { locale } = useLocale();
  const router = useRouter();
  const errorId = useId();
  const [tab, setTab] = useState<Tab>("signIn");
  const [serverError, setServerError] = useState<ServerError | null>(null);
  const isSignUp = tab === "signUp";
  const forgotPasswordHref = getLocalizedUrl("/forgot-password", locale);
  const dashboardHref = getLocalizedUrl("/dashboard", locale);
  const mfaHref = getLocalizedUrl("/mfa", locale);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm({
    resolver: zodResolver(isSignUp ? signUpSchema : signInSchema),
    defaultValues: { email: "", password: "", confirmPassword: "" },
  });

  const visibilityLabels = { show: content.showPassword.value, hide: content.hidePassword.value };
  const tabs = [
    { id: "signIn", label: content.signInTab },
    { id: "signUp", label: content.signUpTab },
  ] as const;

  const fieldError = (key?: string) => {
    if (!key) return undefined;
    const message = content.errors[key as keyof typeof content.errors];
    return message && "value" in message ? message.value : undefined;
  };

  const switchTab = (next: Tab) => {
    setTab(next);
    setServerError(null);
    reset({ email: "", password: "", confirmPassword: "" });
  };

  const onSubmit = handleSubmit(async ({ email, password }) => {
    setServerError(null);
    let retryAfter: string | null = null;

    if (isSignUp) {
      const { error } = await authClient.signUp.email({
        name: email.split("@")[0] || "User",
        email,
        password,
        fetchOptions: { onError: ({ response }) => void (retryAfter = response.headers.get("X-Retry-After")) },
      });
      if (error) {
        if (error.status === 429) {
          setServerError({ key: "tooManyRequests", retryAfter: retryAfter ?? "…" });
          return;
        }
        if (error.code === "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL") {
          setServerError({ key: "userExists" });
          return;
        }
        setServerError({ key: "unknown" });
        return;
      }
      router.push(dashboardHref);
      return;
    }

    const { data, error } = await authClient.signIn.email({
      email,
      password,
      fetchOptions: { onError: ({ response }) => void (retryAfter = response.headers.get("X-Retry-After")) },
    });

    if (error) {
      if (error.status === 429) {
        setServerError({ key: "tooManyRequests", retryAfter: retryAfter ?? "…" });
        return;
      }
      if (error.code === "INVALID_EMAIL_OR_PASSWORD" || error.status === 401) {
        setServerError({ key: "invalidCredentials" });
        return;
      }
      setServerError({ key: "unknown" });
      return;
    }

    if (data && "twoFactorRedirect" in data && data.twoFactorRedirect) {
      const methods =
        "twoFactorMethods" in data && Array.isArray(data.twoFactorMethods) ? data.twoFactorMethods : ["totp"];
      window.sessionStorage.setItem("stolos-mfa-methods", JSON.stringify(methods));
      window.sessionStorage.setItem("stolos-mfa-email", email.toLowerCase());
      window.sessionStorage.removeItem("stolos-mfa-email-mode");
      router.push(mfaHref);
      return;
    }

    router.push(dashboardHref);
  });

  return (
    <AuthShell cardClassName="gap-4xl">
      <header className="flex flex-col items-center gap-2.5 text-center">
        <h1 className="text-lm leading-[34px] font-semibold text-white">
          {isSignUp ? content.titleSignUp : content.titleSignIn}
        </h1>
        <p className="text-s font-light text-white/80">
          {isSignUp ? content.signUpSubtitle : content.signInSubtitle}
        </p>
      </header>

      <div className="flex flex-col gap-xl">
        <div role="tablist" className="flex gap-4xl border-b-2 border-white/30">
          {tabs.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => switchTab(id)}
              className={cn(
                "-mb-0.5 cursor-pointer border-b-2 pb-sm text-s leading-[1.64] font-semibold capitalize transition-colors",
                tab === id
                  ? "border-primary-300 text-primary-300"
                  : "border-transparent text-white/80 hover:text-white",
              )}
            >
              {label}
            </button>
          ))}
        </div>

        <form noValidate className="flex flex-col gap-xl" onSubmit={onSubmit}>
          <div className="flex flex-col gap-m">
            <div className="flex flex-col gap-4">
              <Input
                {...register("email")}
                type="email"
                autoComplete="email"
                placeholder={content.email.value}
                aria-invalid={Boolean(errors.email)}
                className={cn(fieldClass, errors.email && "border-danger bg-danger/5")}
                inputClassName={fieldInputClass}
              />
              {errors.email && (
                <p role="alert" className="text-sx text-danger">
                  {fieldError(errors.email.message)}
                </p>
              )}
            </div>

            <PasswordInput
              {...register("password")}
              label={content.password}
              autoComplete={isSignUp ? "new-password" : "current-password"}
              visibilityLabels={visibilityLabels}
              errorMessage={fieldError(errors.password?.message)}
            />
            {isSignUp && (
              <PasswordInput
                {...register("confirmPassword")}
                label={content.confirmPassword}
                autoComplete="new-password"
                visibilityLabels={visibilityLabels}
                errorMessage={fieldError(errors.confirmPassword?.message)}
              />
            )}
          </div>

          {!isSignUp && (
            <Button asChild variant="ghostDark" textSize="sx" className="self-start font-medium">
              <Link href={forgotPasswordHref}>{content.forgotPassword}</Link>
            </Button>
          )}

          {serverError && (
            <p id={errorId} role="alert" className="text-sx text-danger">
              {serverError.key === "tooManyRequests"
                ? content.errors.tooManyRequests({ seconds: serverError.retryAfter })
                : content.errors[serverError.key]}
            </p>
          )}

          <Button
            type="submit"
            variant="primary"
            size="lg"
            alignment="center"
            textSize="base"
            className="h-[51px] w-full rounded-s text-s font-semibold text-white/90"
            isLoading={isSubmitting}
          >
            {isSignUp ? content.signUpButton : content.signInButton}
          </Button>
        </form>
      </div>

      <footer className="flex items-center justify-center gap-2.5 text-[14px] leading-[1.64] tracking-[-0.02em]">
        <a href="#" className="text-white hover:text-white/80">
          {content.terms}
        </a>
        <span aria-hidden className="h-[11px] w-px bg-white/50" />
        <a href="#" className="text-primary-50 hover:text-white">
          {content.privacy}
        </a>
      </footer>
    </AuthShell>
  );
}
