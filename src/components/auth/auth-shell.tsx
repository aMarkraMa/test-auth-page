import type { ReactNode } from "react";
import { FleetBackground } from "@/components/auth/fleet-background";
import { StolosLogo } from "@/components/brand/stolos-logo";
import { cn } from "@/lib/utils";

type AuthShellProps = {
  children: ReactNode;
  className?: string;
  cardClassName?: string;
  showLogo?: boolean;
};

/** Shared auth layout: fleet cards, logo, frosted card. */
export function AuthShell({ children, className, cardClassName, showLogo = true }: AuthShellProps) {
  return (
    <main
      className={cn(
        "relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-m py-3xl",
        className,
      )}
    >
      <FleetBackground />

      <div className="relative z-10 flex w-full max-w-[37.2rem] flex-col items-center gap-xl">
        {showLogo && <StolosLogo className="-mb-s" />}
        <section
          className={cn(
            "glassmorphism flex w-full flex-col gap-3xl rounded-m px-4xl py-4xl",
            cardClassName,
          )}
        >
          {children}
        </section>
      </div>
    </main>
  );
}
