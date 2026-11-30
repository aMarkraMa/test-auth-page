import Link from "next/link";
import { cn } from "@/lib/utils";

type PasswordResetEmailProps = {
  resetUrl: string;
  className?: string;
};

const StolosMark = () => (
  <svg aria-hidden width="20" height="24" viewBox="0 0 20 24" fill="none">
    <path
      d="M10 1.5c-2.8 1.6-5.2 2.4-7.2 2.4v8.1c0 4.4 2.8 7.6 7.2 10.5 4.4-2.9 7.2-6.1 7.2-10.5V3.9c-2 0-4.4-.8-7.2-2.4Z"
      stroke="white"
      strokeWidth="1.4"
      strokeLinejoin="round"
    />
    <path
      d="M10 6.2c-1.6.9-3 1.4-4.2 1.4v4.3c0 2.4 1.5 4.2 4.2 5.9 2.7-1.7 4.2-3.5 4.2-5.9V7.6c-1.2 0-2.6-.5-4.2-1.4Z"
      fill="white"
      fillOpacity="0.9"
    />
  </svg>
);

const Watermark = () => (
  <svg
    aria-hidden
    viewBox="0 0 167 204"
    fill="none"
    className="pointer-events-none absolute right-0 bottom-0 h-[204px] w-[167px] opacity-10"
  >
    <path
      d="M83.5 12c-24 14-45 21-62 21v70c0 38 24 66 62 91 38-25 62-53 62-91V33c-17 0-38-7-62-21Z"
      stroke="white"
      strokeWidth="10"
      strokeLinejoin="round"
    />
  </svg>
);

/** Figma “Email - Réinitialisation du mot de passe” (node 500:97). */
export function PasswordResetEmail({ resetUrl, className }: PasswordResetEmailProps) {
  return (
    <article
      className={cn(
        "mx-auto flex w-full max-w-[45rem] flex-col items-center gap-xl bg-[linear-gradient(180deg,#4B408C_0%,#272149_50%,#17132A_100%)] px-[6.25rem] py-4xl",
        className,
      )}
    >
      <header className="flex items-center gap-s">
        <StolosMark />
        <span className="text-ms leading-6 font-semibold text-white/90">Stolos</span>
      </header>

      <section className="relative flex w-full flex-col items-center gap-4xl overflow-hidden rounded-m border border-white/[0.08] bg-black/30 px-xl py-4xl shadow-[0_1px_5px_rgba(0,0,0,0.2),0_6px_16px_rgba(0,0,0,0.16)]">
        <Watermark />

        <div className="relative z-10 flex w-full max-w-[29.375rem] flex-col items-center gap-4xl text-center">
          <h2 className="text-m leading-[30px] font-semibold text-white">Réinitialisez votre mot de passe</h2>

          <Link
            href={resetUrl}
            className="inline-flex h-11 items-center justify-center rounded-[4px] bg-primary-400 px-m py-sm text-s leading-5 font-normal text-white/90 transition-colors hover:bg-primary-300"
          >
            Choisir un nouveau mot de passe
          </Link>

          <div className="flex w-full flex-col gap-xl">
            <div className="flex flex-col gap-sm">
              <p className="text-s leading-6 text-white/60">
                Nous avons reçu une demande de réinitialisation du mot de passe de votre compte Stolos. Ce lien expire
                dans une heure.
              </p>
              <p className="text-sx leading-5 text-white/40">
                Si vous n’êtes pas à l’origine de cette demande, vous pouvez ignorer ce message : votre mot de passe
                reste inchangé.
              </p>
            </div>

            <p className="break-all text-xs leading-[18px] text-white/50">
              Ou copiez ce lien dans votre navigateur :{" "}
              <a href={resetUrl} className="text-white/80 underline-offset-2 hover:underline">
                {resetUrl}
              </a>
            </p>
          </div>
        </div>
      </section>

      <p className="max-w-[32.5rem] text-center text-sx leading-5 text-white/50">
        Ceci est un message automatique de{" "}
        <a href="https://histia.ai" className="underline underline-offset-2 hover:text-white/70">
          Histia
        </a>
        . Merci de ne pas y répondre.
      </p>
    </article>
  );
}
