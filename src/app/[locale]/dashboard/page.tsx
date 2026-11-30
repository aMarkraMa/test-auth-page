import { getIntlayer, getLocalizedUrl } from "intlayer";
import type { LocalPromiseParams, NextPageIntlayer } from "next-intlayer";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { auth } from "@/lib/auth";

const DashboardPage: NextPageIntlayer = ({ params }) => (
  <main className="flex min-h-screen items-center justify-center p-8">
    <Suspense>
      <Account params={params} />
    </Suspense>
  </main>
);

const Account = async ({ params }: LocalPromiseParams) => {
  const { locale } = await params;
  await connection();
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect(getLocalizedUrl("/login", locale));

  const content = getIntlayer("dashboard", locale);

  return (
    <section className="glassmorphism flex w-full max-w-[36rem] flex-col gap-xl rounded-m px-3xl py-2xl">
      <h1 className="text-center text-m font-semibold">{content.title}</h1>
      <dl className="grid grid-cols-[auto_1fr] gap-x-xl gap-y-s text-sx">
        <dt className="text-white/60">{content.name}</dt>
        <dd>{session.user.name}</dd>
        <dt className="text-white/60">{content.email}</dt>
        <dd>{session.user.email}</dd>
      </dl>
    </section>
  );
};

export default DashboardPage;
