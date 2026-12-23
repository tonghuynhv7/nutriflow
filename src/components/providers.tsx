"use client";

import { useEffect } from "react";
import { MotionConfig } from "framer-motion";
import { ThemeProvider } from "next-themes";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useStore } from "@/lib/store";
import { startSync } from "@/lib/sync";

export function Providers({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    let stop = () => {};
    let left = false;
    void Promise.resolve(useStore.persist.rehydrate()).then(() => {
      if (!left) stop = startSync();
    });
    return () => {
      left = true;
      stop();
    };
  }, []);

  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
      <MotionConfig reducedMotion="user">
        <TooltipProvider delay={300}>{children}</TooltipProvider>
      </MotionConfig>
      <Toaster position="top-center" />
    </ThemeProvider>
  );
}
