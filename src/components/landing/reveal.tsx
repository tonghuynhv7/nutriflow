"use client";

import { motion } from "framer-motion";

/** Trượt nhẹ khi cuộn tới. Không giấu nội dung, để không có JS vẫn đọc được. */
export function Reveal({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div className={className} initial={{ y: 14 }} whileInView={{ y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.4, ease: "easeOut" }}>
      {children}
    </motion.div>
  );
}
