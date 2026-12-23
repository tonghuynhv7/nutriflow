import { useSyncExternalStore } from "react";
import { useStore } from "@/lib/store";

const subscribe = (cb: () => void) => useStore.persist.onFinishHydration(cb);

/** true khi dữ liệu trong trình duyệt đã được nạp xong. */
export function useHydrated() {
  return useSyncExternalStore(
    subscribe,
    () => useStore.persist.hasHydrated(),
    () => false,
  );
}
