import { toast } from "sonner";
import { apply, diff, isEmpty } from "./changes";
import { cloudEnabled, db, pull, push, toCloudUser, type CloudUser } from "./cloud";
import { DEFAULT_PROFILE, DEMO_ID, useStore } from "./store";
import type { UserData } from "./types";

// Store là bản làm việc trên máy, phản hồi ngay. File này gửi thay đổi lên
// Supabase ở phía sau và lấy về những gì đổi từ thiết bị khác.

let queue: Promise<unknown> = Promise.resolve();
/** Mỗi lúc chỉ một lượt gửi hoặc nhận, để hai bản không đè nhau. */
const serial = <T,>(job: () => Promise<T>): Promise<T> => {
  const run = queue.then(job);
  queue = run.catch(() => {});
  return run;
};

/** Lấy bản mới nhất, giữ lại những thay đổi trên máy chưa kịp gửi. */
const refresh = (userId: string) =>
  serial(async () => {
    const remote = await pull(userId);
    useStore.setState((s) => {
      const local = s.data[userId];
      const base = s.synced[userId];
      const next: UserData =
        local && base ? apply(remote, diff(base, local), DEFAULT_PROFILE) : { ...remote, profile: remote.profile ?? DEFAULT_PROFILE };
      const changed = !local || !isEmpty(diff(local, next));
      return {
        synced: { ...s.synced, [userId]: remote },
        ...(changed && { data: { ...s.data, [userId]: next }, rev: s.rev + 1 }),
      };
    });
  });

/** Gửi hết thay đổi đang chờ. */
const flush = (userId: string) =>
  serial(async () => {
    for (;;) {
      const { data, synced } = useStore.getState();
      const local = data[userId];
      const base = synced[userId];
      if (!local || !base) return;
      const changes = diff(base, local);
      if (isEmpty(changes)) return;
      await push(userId, changes);
      useStore.setState((s) => (s.synced[userId] ? { synced: { ...s.synced, [userId]: local } } : s));
    }
  });

/** Mở tài khoản sau khi Supabase đã xác nhận đăng nhập. */
export async function enter(user: CloudUser) {
  await refresh(user.id);
  useStore.setState({ cloud: user, userId: user.id });
}

/** Gửi nốt thay đổi rồi xóa bản lưu trên máy này. Trả về false nếu chưa gửi được. */
export async function leave(userId: string) {
  const sent = await flush(userId).then(() => true, () => false);
  await db().auth.signOut({ scope: "local" });
  useStore.setState((s) => ({ userId: null, cloud: null, ...(sent && forget(s, userId)) }));
  return sent;
}

type Cached = Pick<ReturnType<typeof useStore.getState>, "data" | "synced">;
export function forget({ data, synced }: Cached, userId: string): Cached {
  const drop = <T,>(o: Record<string, T>) => Object.fromEntries(Object.entries(o).filter(([k]) => k !== userId));
  return { data: drop(data), synced: drop(synced) };
}

const SEND_AFTER = 600;
const RETRY_AFTER = 15_000;
const REFRESH_AFTER = 30_000;

/** Bật đồng bộ. Gọi một lần sau khi store đã nạp từ trình duyệt. */
export function startSync() {
  if (!cloudEnabled) return () => {};
  let timer: ReturnType<typeof setTimeout> | undefined;
  let failing = false;
  let refreshedAt = 0;

  const current = () => {
    const { userId, cloud } = useStore.getState();
    return cloud && cloud.id === userId ? userId : null;
  };
  const send = async () => {
    const id = current();
    if (!id) return;
    try {
      await flush(id);
      if (failing) toast.success("Đã lưu lên máy chủ");
      failing = false;
    } catch {
      if (!failing) toast.error("Chưa lưu được lên máy chủ", { description: "Thay đổi vẫn còn trên máy này và sẽ được gửi lại." });
      failing = true;
      schedule(RETRY_AFTER);
    }
  };
  const schedule = (ms: number) => {
    clearTimeout(timer);
    timer = setTimeout(send, ms);
  };
  const reload = async (id: string) => {
    refreshedAt = Date.now();
    // Lỗi mạng lúc này không sao, bản trên máy vẫn dùng được.
    await refresh(id).catch(() => {});
    // Tên có thể đã đổi trên thiết bị khác, phiên lưu trên máy vẫn giữ tên cũ.
    const { data } = await db().auth.getUser();
    if (data.user && current() === data.user.id) useStore.setState({ cloud: toCloudUser(data.user) });
    schedule(0);
  };

  // Tài khoản kiểu cũ chỉ có trong trình duyệt, không mở được ở chế độ này.
  const { userId } = useStore.getState();
  if (userId && userId !== DEMO_ID && !current()) useStore.setState({ userId: null });

  const stopStore = useStore.subscribe((s, prev) => {
    const id = current();
    if (id && (s.data[id] !== prev.data[id] || s.userId !== prev.userId)) schedule(SEND_AFTER);
  });
  const { data: auth } = db().auth.onAuthStateChange((event, session) => {
    // Supabase giữ khóa trong lúc gọi hàm này, nên hoãn việc gọi máy chủ.
    setTimeout(() => {
      if (event === "INITIAL_SESSION" && session) {
        const user = toCloudUser(session.user);
        if (current() === user.id) void reload(user.id);
        else enter(user).catch(() => toast.error("Không tải được dữ liệu", { description: "Hãy kiểm tra mạng rồi tải lại trang." }));
      } else if ((event === "INITIAL_SESSION" || event === "SIGNED_OUT") && !session && current()) {
        useStore.setState({ userId: null, cloud: null });
      }
    }, 0);
  });
  const onOnline = () => schedule(0);
  const onVisible = () => {
    const id = current();
    if (id && document.visibilityState === "visible" && Date.now() - refreshedAt > REFRESH_AFTER) void reload(id);
  };
  window.addEventListener("online", onOnline);
  document.addEventListener("visibilitychange", onVisible);

  return () => {
    clearTimeout(timer);
    stopStore();
    auth.subscription.unsubscribe();
    window.removeEventListener("online", onOnline);
    document.removeEventListener("visibilitychange", onVisible);
  };
}
