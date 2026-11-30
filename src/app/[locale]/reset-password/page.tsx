"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { getLocalizedUrl } from "intlayer";
import { useIntlayer, useLocale } from "next-intlayer";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import { Suspense, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import logo from "@/assets/logo.svg";
import { StolosLogo } from "@/components/brand/stolos-logo";
import { Button } from "@/components/ui/button";
import { PasswordInput } from "@/components/ui/password-input";
import { authClient } from "@/lib/auth-client";
import { useLocationHref, writeStoredValue } from "@/lib/browser-storage";

const schema = z
  .object({
    password: z.string().min(8, "passwordTooShort"),
    confirmPassword: z.string(),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: "passwordMismatch",
    path: ["confirmPassword"],
  });

type FormErrorKey = "passwordTooShort" | "passwordMismatch";
type ServerErrorKey = "invalidToken" | "unknown";
type Step = "confirm" | "form";

/** Large logo.svg watermark: centered, slightly low — only the top half shows. */
const LogoWatermark = () => (
  <div
    aria-hidden
    className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center overflow-hidden"
  >
    <Image
      src={logo}
      alt=""
      width={169}
      height={167}
      unoptimized
      className="h-[220px] w-[222px] translate-y-[48%] opacity-10"
    />
  </div>
);

const pageBg =
  "flex min-h-screen flex-col items-center justify-center bg-[radial-gradient(ellipse_40%_35%_at_50%_0%,#5e4fb0_0%,transparent_100%),radial-gradient(ellipse_40%_25%_at_50%_100%,#5e4fb0_0%,transparent_100%)] p-8";

const ResetPasswordForm = () => {
  const content = useIntlayer("reset-password");
  const { locale } = useLocale();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  // Better Auth redirects expired or already-used links here with `?error=INVALID_TOKEN` and no token.
  const linkRejected = searchParams.has("error");

  const [step, setStep] = useState<Step>("confirm");
  const [done, setDone] = useState(false);
  const pageUrl = useLocationHref();
  const [serverError, setServerError] = useState<ServerErrorKey | null>(token ? null : "invalidToken");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema) });

  const visibilityLabels = { show: content.showPassword.value, hide: content.hidePassword.value };
  const fieldError = (message?: string) =>
    message ? content.errors[message as FormErrorKey].value : undefined;
  const signInHref = getLocalizedUrl("/login", locale);

  const onSubmit = handleSubmit(async ({ password }) => {
    if (!token) {
      setServerError("invalidToken");
      return;
    }
    setServerError(null);
    const { error } = await authClient.resetPassword({ newPassword: password, token });
    if (error) {
      setServerError(error.code === "INVALID_TOKEN" ? "invalidToken" : "unknown");
      return;
    }
    setDone(true);
  });

  if (done) {
    return (
      <div className={`${pageBg} gap-xl`}>
        <StolosLogo />
        <section className="glassmorphism flex w-full max-w-[36rem] flex-col gap-2xl rounded-m px-3xl py-2xl text-center">
          <header className="flex flex-col gap-s">
            <h1 className="text-lm font-semibold text-white">{content.successTitle}</h1>
            <p className="text-s font-light text-white/80">{content.successBody}</p>
          </header>
          <Button
            asChild
            variant="primary"
            size="lg"
            alignment="center"
            textSize="base"
            className="h-[51px] w-full rounded-s text-s font-semibold text-white/90"
          >
            <Link href={signInHref}>{content.goToSignIn}</Link>
          </Button>
        </section>
      </div>
    );
  }

  if (!token || serverError === "invalidToken") {
    return (
      <div className={`${pageBg} gap-xl`}>
        <StolosLogo />
        <section className="glassmorphism flex w-full max-w-[36rem] flex-col gap-2xl rounded-m px-3xl py-2xl text-center">
          <header className="flex flex-col gap-s">
            <h1 className="text-lm font-semibold text-white">{content.invalidTitle}</h1>
            <p role="alert" className="text-s text-danger">
              {token || linkRejected ? content.errors.invalidToken : content.errors.missingToken}
            </p>
          </header>
          <Button
            asChild
            variant="primary"
            size="lg"
            alignment="center"
            textSize="base"
            className="h-[51px] w-full rounded-s text-s font-semibold text-white/90"
          >
            <Link
              href={getLocalizedUrl("/forgot-password", locale)}
              onClick={() => writeStoredValue("session", "stolos-reset-sent-email", null)}
            >
              {content.requestNewLink}
            </Link>
          </Button>
          <Button asChild variant="ghostDark" textSize="sx" className="self-center font-medium">
            <Link href={signInHref}>{content.backToSignIn}</Link>
          </Button>
        </section>
      </div>
    );
  }

  // Step 1 — open link landing (choose to reset)
  if (step === "confirm") {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-[linear-gradient(180deg,#4B408C_0%,#272149_50%,#17132A_100%)] px-m py-4xl">
        <div className="flex w-full max-w-[45rem] flex-col items-center gap-xl px-[clamp(1rem,8vw,6.25rem)]">
          <header className="flex items-center gap-s">
            <Image
              src={logo}
              alt=""
              width={169}
              height={167}
              unoptimized
              className="h-6 w-[24px] object-contain"
            />
            <span className="text-ms leading-6 font-semibold text-white/90">Stolos</span>
          </header>

          <section className="relative flex w-full flex-col items-center gap-4xl overflow-hidden rounded-m border border-white/[0.08] bg-black/30 px-xl py-4xl shadow-[0_1px_5px_rgba(0,0,0,0.2),0_6px_16px_rgba(0,0,0,0.16)]">
            <LogoWatermark />

            <div className="relative z-10 flex w-full max-w-[29.375rem] flex-col items-center gap-4xl text-center">
              <h1 className="text-m leading-[30px] font-semibold text-white">{content.confirmTitle}</h1>

              <Button
                type="button"
                variant="primary"
                alignment="center"
                className="h-11 rounded-[4px] px-m py-sm text-s leading-5 font-normal text-white/90"
                onClick={() => setStep("form")}
              >
                {content.confirmButton}
              </Button>

              <div className="flex w-full flex-col gap-xl">
                <div className="flex flex-col gap-sm">
                  <p className="text-s leading-6 text-white/60">{content.confirmBody}</p>
                  <p className="text-sx leading-5 text-white/40">{content.confirmDisclaimer}</p>
                </div>

                <p className="break-all text-xs leading-[18px] text-white/50">
                  {content.copyLinkLabel}{" "}
                  <span className="text-white/80">{pageUrl || `…?token=${token}`}</span>
                </p>
              </div>
            </div>
          </section>

          <p className="max-w-[32.5rem] text-center text-sx leading-5 text-white/50">
            {content.autoFooter}{" "}
            <a href="https://histia.ai" className="underline underline-offset-2 hover:text-white/70">
              Histia
            </a>
            {content.autoFooterEnd}
          </p>
        </div>
      </main>
    );
  }

  // Step 2 — create new password form
  return (
    <div className={`${pageBg} gap-xl`}>
      <StolosLogo />
      <section className="glassmorphism flex w-full max-w-[36rem] flex-col gap-3xl rounded-m px-4xl py-4xl">
        <header className="flex flex-col items-center gap-sm text-center">
          <h1 className="text-lm leading-[34px] font-semibold text-white">{content.title}</h1>
          <p className="text-s font-light text-white/80">{content.subtitle}</p>
        </header>

        <form noValidate className="flex flex-col gap-2xl" onSubmit={onSubmit}>
          <div className="flex flex-col gap-m">
            <PasswordInput
              {...register("password")}
              label={content.password}
              autoComplete="new-password"
              visibilityLabels={visibilityLabels}
              errorMessage={fieldError(errors.password?.message)}
            />
            <PasswordInput
              {...register("confirmPassword")}
              label={content.confirmPassword}
              autoComplete="new-password"
              visibilityLabels={visibilityLabels}
              errorMessage={fieldError(errors.confirmPassword?.message)}
            />
          </div>

          {serverError === "unknown" && (
            <p role="alert" className="text-sx text-danger">
              {content.errors[serverError]}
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
            {content.submit}
          </Button>
        </form>

        <Button asChild variant="ghostDark" textSize="sx" className="self-center font-medium">
          <Link href={signInHref}>{content.backToSignIn}</Link>
        </Button>
      </section>
    </div>
  );
};

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <main className={pageBg}>
          <p className="text-sx text-white/60">…</p>
        </main>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  );
}
