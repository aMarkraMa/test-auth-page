import { connection } from "next/server";
import { Suspense } from "react";
import { prisma } from "@/lib/prisma";

// Development mailbox for reset (and MFA) emails. Required by the exercise at `/email`.

const loadMails = () =>
  prisma.devMail.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
  });

const time = (date: Date) => date.toLocaleString("fr-FR");

const kindLabel = (kind: "MFA_CODE" | "PASSWORD_RESET") =>
  kind === "PASSWORD_RESET" ? "Password reset" : "MFA code";

const Mails = async () => {
  await connection();
  const mails = await loadMails();

  if (mails.length === 0) {
    return <p className="opacity-60">No emails yet. Request a password reset from the app first.</p>;
  }

  return (
    <ul className="flex flex-col gap-4">
      {mails.map((mail) => (
        <li key={mail.id} className="border-b border-current/10 pb-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs uppercase opacity-60">
            <span>{kindLabel(mail.kind)}</span>
            <span>{time(mail.createdAt)}</span>
          </div>
          <p className="mt-1 text-sm">
            To: <span className="font-semibold">{mail.to}</span>
          </p>
          {mail.kind === "PASSWORD_RESET" ? (
            <a className="mt-2 inline-block break-all underline" href={mail.content}>
              Open reset link
            </a>
          ) : (
            <p className="mt-2 text-2xl font-semibold tracking-widest tabular-nums">{mail.content}</p>
          )}
          {mail.kind === "PASSWORD_RESET" && (
            <p className="mt-1 break-all text-xs opacity-50">{mail.content}</p>
          )}
        </li>
      ))}
    </ul>
  );
};

export default function EmailPage() {
  return (
    <main className="mx-auto flex w-full max-w-[48rem] flex-col gap-6 p-8 font-mono text-sm">
      <header className="flex flex-col gap-1">
        <h1 className="text-xl font-semibold">/email</h1>
        <p className="opacity-60">
          Development inbox. Password-reset emails land here (also listed on{" "}
          <a className="underline" href="/code">
            /code
          </a>
          ).
        </p>
      </header>
      <Suspense fallback={<p className="opacity-60">Loading…</p>}>
        <Mails />
      </Suspense>
    </main>
  );
}
