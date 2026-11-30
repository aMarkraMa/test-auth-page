"use client";

import { getLocalizedUrl } from "intlayer";
import { useIntlayer, useLocale } from "next-intlayer";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useEffect, useEffectEvent, useRef, useState, useTransition } from "react";
import { AuthShell } from "@/components/auth/auth-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { OtpInput } from "@/components/ui/otp-input";
import { authClient } from "@/lib/auth-client";
import {
  remainingCooldown,
  startCooldown,
  useCooldown,
  useStoredValue,
  writeStoredValue,
} from "@/lib/browser-storage";
import { cn } from "@/lib/utils";

type Factor = "totp" | "otp";
type View = "code" | "recovery";

type ServerError =
  | { key: "invalidCode" }
  | { key: "sessionExpired" }
  | { key: "unknown" }
  | { key: "tooManyRequests"; retryAfter: string };

/** Matches `RESEND_COOLDOWN_SECONDS` in `src/lib/auth.ts`. */
const RESEND_COOLDOWN_SECONDS = 30;
const methodsKey = "stolos-mfa-methods";
const emailKey = "stolos-mfa-email";
const emailModeKey = "stolos-mfa-email-mode";

const parseMethods = (raw: string | null | undefined): Factor[] => {
  try {
    return raw ? (JSON.parse(raw) as string[]).filter((m): m is Factor => m === "totp" || m === "otp") : [];
  } catch {
    return [];
  }
};

const clearPendingSignIn = () => {
  writeStoredValue("session", methodsKey, null);
  writeStoredValue("session", emailKey, null);
  writeStoredValue("session", emailModeKey, null);
};

export default function MfaPage() {
  const content = useIntlayer("mfa");
  const { locale } = useLocale();
  const router = useRouter();
  const storedMethods = useStoredValue("session", methodsKey);
  const storedEmail = useStoredValue("session", emailKey);
  const storedEmailMode = useStoredValue("session", emailModeKey);
  const [view, setView] = useState<View>("code");
  const [code, setCode] = useState("");
  const [recovery, setRecovery] = useState("");
  const [serverError, setServerError] = useState<ServerError | null>(null);
  const [isPending, startTransition] = useTransition();

  const dashboardHref = getLocalizedUrl("/dashboard", locale);
  const loginHref = getLocalizedUrl("/login", locale);
  const factors = parseMethods(storedMethods);
  const hasOtp = factors.includes("otp");
  const hasTotp = factors.includes("totp");
  const otpOnly = hasOtp && !hasTotp;
  const emailMode = otpOnly || storedEmailMode === "1";
  const cooldownKey = `stolos-mfa-otp-sent-at:${storedEmail ?? ""}`;
  const cooldown = useCooldown(storedMethods ? cooldownKey : null, RESEND_COOLDOWN_SECONDS);

  const mapError = (error: { status?: number; code?: string | null }, retryAfter?: string | null): ServerError => {
    if (error.status === 429) return { key: "tooManyRequests", retryAfter: retryAfter ?? "…" };
    if (error.code === "INVALID_TWO_FACTOR_COOKIE") return { key: "sessionExpired" };
    if (error.code === "INVALID_CODE" || error.status === 401) return { key: "invalidCode" };
    return { key: "unknown" };
  };

  const requestOtp = () =>
    startTransition(async () => {
      let retryAfter: string | null = null;
      const { error } = await authClient.twoFactor.sendOtp({
        fetchOptions: { onError: ({ response }) => void (retryAfter = response.headers.get("X-Retry-After")) },
      });
      if (error) {
        if (error.status === 429) startCooldown(cooldownKey, RESEND_COOLDOWN_SECONDS, Number(retryAfter) || undefined);
        setServerError(mapError(error, retryAfter));
        return;
      }
      startCooldown(cooldownKey, RESEND_COOLDOWN_SECONDS);
      writeStoredValue("session", emailModeKey, "1");
      setCode("");
    });

  const sendOtp = () => {
    setServerError(null);
    requestOtp();
  };

  const autoSent = useRef(false);
  const signedIn = useRef(false);
  const finishSignIn = () => {
    signedIn.current = true;
    clearPendingSignIn();
    router.push(dashboardHref);
  };

  const onArrival = useEffectEvent(() => {
    if (storedMethods === undefined || signedIn.current) return;
    if (factors.length === 0) {
      router.replace(loginHref);
      return;
    }
    // Email-only accounts get a code as soon as they reach this screen, unless one was just sent.
    if (otpOnly && !autoSent.current && remainingCooldown(cooldownKey, RESEND_COOLDOWN_SECONDS) === 0) {
      autoSent.current = true;
      requestOtp();
    }
  });

  useEffect(() => onArrival(), [storedMethods]);

  const verifyTotpOrOtp = (value: string) => {
    if (value.length !== 6) return;
    setServerError(null);
    startTransition(async () => {
      let { error } = emailMode
        ? await authClient.twoFactor.verifyOtp({ code: value })
        : await authClient.twoFactor.verifyTotp({ code: value });
      if (error?.code === "INVALID_CODE" && emailMode && hasTotp) {
        ({ error } = await authClient.twoFactor.verifyTotp({ code: value }));
      }
      if (error) {
        setServerError(mapError(error));
        setCode("");
        return;
      }
      finishSignIn();
    });
  };

  const verifyRecovery = () => {
    if (!recovery.trim()) return;
    setServerError(null);
    startTransition(async () => {
      const { error } = await authClient.twoFactor.verifyBackupCode({ code: recovery.trim() });
      if (error) {
        setServerError(mapError(error));
        return;
      }
      finishSignIn();
    });
  };

  const hint =
    view === "recovery"
      ? content.hintRecovery
      : emailMode
        ? content.hintEmailOnly
        : hasOtp && hasTotp
          ? content.hintAppOrEmail
          : content.hintAppOnly;

  const errorMessage = serverError && (
    <div className="flex flex-col items-center gap-xs">
      <p role="alert" className="text-sx text-danger">
        {serverError.key === "tooManyRequests"
          ? content.errors.tooManyRequests({ seconds: serverError.retryAfter })
          : content.errors[serverError.key]}
      </p>
      {serverError.key === "sessionExpired" && (
        <Link
          href={loginHref}
          onClick={clearPendingSignIn}
          className="text-sx font-medium text-primary-200 hover:text-primary-100"
        >
          {content.backToLogin}
        </Link>
      )}
    </div>
  );

  if (view === "recovery") {
    return (
      <AuthShell cardClassName="items-center gap-3xl text-center">
        <h1 className="text-lm leading-[34px] font-semibold text-white">{content.recoveryTitle}</h1>

        <form
          className="flex w-full flex-col items-center gap-2xl"
          onSubmit={(event) => {
            event.preventDefault();
            verifyRecovery();
          }}
        >
          <Input
            value={recovery}
            onChange={(event) => setRecovery(event.target.value)}
            placeholder={content.recoveryPlaceholder.value}
            autoComplete="one-time-code"
            className="h-[49px] w-full rounded-s border border-white/40 bg-white/5 px-l hover:border-white/60 focus-within:border-white/60"
            inputClassName="h-full text-sx text-white/80 placeholder:text-white/80"
          />

          {errorMessage}

          <Button
            type="submit"
            variant="primary"
            alignment="center"
            className="h-[51px] w-full rounded-s text-s font-semibold text-white/90"
            isLoading={isPending}
          >
            {content.validate}
          </Button>
        </form>

        <Button
          type="button"
          variant="ghostDark"
          textSize="sx"
          className="font-medium"
          onClick={() => {
            setView("code");
            setServerError(null);
            setRecovery("");
          }}
        >
          {content.useVerification}
        </Button>

        <p className="max-w-[31rem] text-s font-light text-white/80">{content.hintRecovery}</p>
      </AuthShell>
    );
  }

  return (
    <AuthShell cardClassName="items-center gap-3xl text-center">
      <h1 className="text-lm leading-[34px] font-semibold text-white">{content.title}</h1>

      <div className="flex w-full flex-col items-center gap-sm">
        <OtpInput
          value={code}
          onChange={setCode}
          onComplete={verifyTotpOrOtp}
          disabled={isPending}
          autoFocus
          cellLabel={(position) => `${content.digit.value} ${position}`}
        />

        <div className="flex flex-col items-center gap-m pt-sm">
          {hasOtp && (
            <Button
              type="button"
              variant="ghostDark"
              textSize="sx"
              className={cn("font-medium", cooldown > 0 && "text-white/50")}
              disabled={cooldown > 0 || isPending}
              onClick={sendOtp}
            >
              {emailMode || cooldown > 0
                ? cooldown > 0
                  ? content.resendIn({ seconds: String(cooldown) })
                  : content.resend
                : content.sendEmailCode}
            </Button>
          )}

          <Button
            type="button"
            variant="ghostDark"
            textSize="sx"
            className="font-medium"
            onClick={() => {
              setView("recovery");
              setServerError(null);
              setCode("");
            }}
          >
            {content.useRecovery}
          </Button>
        </div>
      </div>

      {errorMessage}

      <p className="max-w-[31rem] text-s font-light text-white/80">{hint}</p>
    </AuthShell>
  );
}
