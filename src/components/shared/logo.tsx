import Link from "next/link";
import { Leaf } from "lucide-react";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <span className={cn("grid size-9 shrink-0 place-items-center rounded-md bg-brand text-white dark:text-[#052e16]", className)}>
      <Leaf className="size-5" aria-hidden />
    </span>
  );
}

export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="flex items-center gap-2.5 rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
      <LogoMark />
      <span className="text-lg font-bold tracking-tight max-[359px]:sr-only">NutriFlow</span>
    </Link>
  );
}
