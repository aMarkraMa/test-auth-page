"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { getLocalizedUrl } from "intlayer";
import { useIntlayer, useLocale } from "next-intlayer";
import Link from "next/link";
import { useId, useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import {
  remainingCooldown,
  startCooldown,
  useCooldown,
  useStoredValue,
  writeStoredValue,
} from "@/lib/browser-storage";
import { cn } from "@/lib/utils";

/** Matches `RESEND_COOLDOWN_SECONDS` in `src/lib/auth.ts`. */
const RESEND_COOLDOWN_SECONDS = 30;
const sentEmailKey = "stolos-reset-sent-email";
const sentAtKey = (email: string) => `stolos-reset-sent-at:${email.toLowerCase()}`;

type ServerError =
  | { key: "unknown" }
  | { key: "tooManyRequests"; retryAfter: string };

const schema = z.object({
  email: z.email("invalidEmail"),
});

export default function ForgotPasswordPage() {
  const content = useIntlayer("forgot-password");
  const { locale } = useLocale();
  const errorId = useId();
  const sentEmail = useStoredValue("session", sentEmailKey);
  const cooldown = useCooldown(sentEmail ? sentAtKey(sentEmail) : null, RESEND_COOLDOWN_SECONDS);
  const [serverError, setServerError] = useState<ServerError | null>(null);
  const [isResending, startResend] = useTransition();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema) });

  const requestReset = async (email: string) => {
    setServerError(null);
    let retryAfter: string | null = null;
    const { error } = await authClient.requestPasswordReset({
      email,
      redirectTo: getLocalizedUrl("/reset-password", locale),
      fetchOptions: { onError: ({ response }) => void (retryAfter = response.headers.get("X-Retry-After")) },
    });
    if (error) {
      if (error.status === 429) {
        startCooldown(sentAtKey(email), RESEND_COOLDOWN_SECONDS, Number(retryAfter) || undefined);
        writeStoredValue("session", sentEmailKey, email);
        setServerError({ key: "tooManyRequests", retryAfter: retryAfter ?? "…" });
        return;
      }
      setServerError({ key: "unknown" });
      return;
    }
    // Always show the same confirmation, whether the account exists or not.
    startCooldown(sentAtKey(email), RESEND_COOLDOWN_SECONDS);
    writeStoredValue("session", sentEmailKey, email);
  };

  const onSubmit = handleSubmit(async ({ email }) => {
    if (remainingCooldown(sentAtKey(email), RESEND_COOLDOWN_SECONDS) > 0) {
      writeStoredValue("session", sentEmailKey, email);
      return;
    }
    await requestReset(email);
  });

  const signInHref = getLocalizedUrl("/login", locale);
  const leaveSentState = () => writeStoredValue("session", sentEmailKey, null);

  if (sentEmail) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[radial-gradient(ellipse_40%_35%_at_50%_0%,#5e4fb0_0%,transparent_100%),radial-gradient(ellipse_40%_25%_at_50%_100%,#5e4fb0_0%,transparent_100%)] p-8">
        <section className="glassmorphism flex w-full max-w-[36rem] flex-col items-center gap-3xl rounded-m px-3xl py-2xl text-center">
          <header className="flex flex-col items-center gap-sm">
            <h1 className="text-lm leading-[34px] font-semibold text-white">{content.sentTitle}</h1>
            <p className="max-w-[31rem] text-s font-light text-white/80">{content.sentBody}</p>
          </header>

          {serverError && (
            <p role="alert" className="text-sx text-danger">
              {serverError.key === "tooManyRequests"
                ? content.errors.tooManyRequests({ seconds: serverError.retryAfter })
                : content.errors.unknown}
            </p>
          )}

          <div className="flex flex-col items-center gap-m">
            <Button
              type="button"
              variant="ghostDark"
              textSize="sx"
              className="font-medium"
              disabled={cooldown > 0 || isResending}
              onClick={() => startResend(() => requestReset(sentEmail))}
            >
              {cooldown > 0 ? content.resendIn({ seconds: String(cooldown) }) : content.resend}
            </Button>
            <Button asChild variant="ghostDark" textSize="sx" className="font-medium">
              <Link href={signInHref} onClick={leaveSentState}>
                {content.backToSignIn}
              </Link>
            </Button>
          </div>
        </section>
      </main>
    );
  }

  const emailError = errors.email?.message === "invalidEmail" ? content.errors.invalidEmail.value : undefined;

  return (
    <main className="flex min-h-screen items-center justify-center bg-[radial-gradient(ellipse_40%_35%_at_50%_0%,#5e4fb0_0%,transparent_100%),radial-gradient(ellipse_40%_25%_at_50%_100%,#5e4fb0_0%,transparent_100%)] p-8">
      <section className="glassmorphism flex w-full max-w-[36rem] flex-col gap-2xl rounded-m px-3xl py-2xl">
        <header className="flex flex-col items-center gap-s text-center">
          <h1 className="text-m font-semibold">{content.title}</h1>
          <p className="text-sx text-white/60">{content.subtitle}</p>
        </header>

        <form noValidate className="flex flex-col gap-m" onSubmit={onSubmit}>
          <div className="flex flex-col gap-4">
            <Input
              {...register("email")}
              type="email"
              autoComplete="email"
              placeholder={content.email.value}
              aria-invalid={Boolean(emailError)}
              aria-describedby={emailError ? errorId : undefined}
              className={cn(
                "rounded-sm border border-white/40 bg-black/10 px-4 py-2.5 hover:border-white/60 focus-within:border-white/60",
                emailError && "border-danger bg-danger/5 hover:border-danger focus-within:border-danger",
              )}
              inputClassName="h-7 text-lg placeholder:text-white/40"
            />
            {emailError && (
              <p id={errorId} role="alert" className="text-sx text-danger">
                {emailError}
              </p>
            )}
          </div>

          {serverError && (
            <p role="alert" className="text-sx text-danger">
              {serverError.key === "tooManyRequests"
                ? content.errors.tooManyRequests({ seconds: serverError.retryAfter })
                : content.errors.unknown}
            </p>
          )}

          <Button
            type="submit"
            variant="primary"
            size="lg"
            alignment="center"
            textSize="base"
            className="mt-s w-full"
            isLoading={isSubmitting}
          >
            {content.submit}
          </Button>
        </form>

        <Button asChild variant="ghostLight" className="self-center">
          <Link href={signInHref}>{content.backToSignIn}</Link>
        </Button>
      </section>
    </main>
  );
}
