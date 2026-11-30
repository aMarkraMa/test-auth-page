import Image from "next/image";
import logo from "@/assets/logo.svg";
import { cn } from "@/lib/utils";

type StolosLogoProps = {
  className?: string;
};

/** Stolos logo from `src/assets/logo.svg` — Figma size 169×167. */
export function StolosLogo({ className }: StolosLogoProps) {
  return (
    <Image
      src={logo}
      alt=""
      width={169}
      height={167}
      unoptimized
      priority
      className={cn("h-[167px] w-[169px] shrink-0", className)}
    />
  );
}
