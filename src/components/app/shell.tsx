"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { BookOpenText, ChartColumn, ChevronsUpDown, LayoutDashboard, LogOut, Plus, Search, Soup, UserRound } from "lucide-react";
import { Logo, LogoMark } from "@/components/shared/logo";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { useHydrated } from "@/hooks/use-hydrated";
import { useAccount, useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { AddFoodProvider, useAddFood } from "./add-food";

const NAV = [
  { href: "/tong-quan", label: "Tổng quan", short: "Tổng quan", icon: LayoutDashboard },
  { href: "/nhat-ky", label: "Nhật ký ăn uống", short: "Nhật ký", icon: BookOpenText },
  { href: "/tra-cuu", label: "Tra cứu calo", short: "Tra cứu", icon: Search },
  { href: "/mon-viet", label: "Món ăn Việt Nam", short: "Món Việt", icon: Soup },
  { href: "/thong-ke", label: "Thống kê", short: "Thống kê", icon: ChartColumn },
  { href: "/ho-so", label: "Hồ sơ", short: "Hồ sơ", icon: UserRound },
];

const initials = (name: string) =>
  name.split(/\s+/).filter(Boolean).slice(-2).map((w) => w[0]).join("").toUpperCase();

export function AppShell({ children }: { children: React.ReactNode }) {
  const hydrated = useHydrated();
  const { signedIn } = useAccount();
  const router = useRouter();

  useEffect(() => {
    if (hydrated && !signedIn) router.replace("/dang-nhap");
  }, [hydrated, signedIn, router]);

  if (!hydrated || !signedIn) return <ShellSkeleton />;

  return (
    <AddFoodProvider>
      <SidebarProvider defaultOpen={!document.cookie.includes("sidebar_state=false")}>
        <AppSidebar />
        <SidebarInset className="min-w-0">
          <Topbar />
          <div className="mx-auto w-full max-w-7xl flex-1 px-4 pt-5 pb-28 sm:px-6 md:pb-10 lg:px-8">{children}</div>
        </SidebarInset>
        <BottomNav />
      </SidebarProvider>
    </AddFoodProvider>
  );
}

function AppSidebar() {
  const pathname = usePathname();
  const { setOpenMobile } = useSidebar();
  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="p-3 group-data-[collapsible=icon]:px-2.5">
        <div className="flex h-10 items-center group-data-[collapsible=icon]:hidden"><Logo href="/tong-quan" /></div>
        <Link href="/tong-quan" aria-label="NutriFlow, về tổng quan" className="hidden size-10 place-items-center group-data-[collapsible=icon]:grid">
          <LogoMark />
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup className="px-3 group-data-[collapsible=icon]:px-2.5">
          <nav aria-label="Điều hướng chính">
            <SidebarMenu className="gap-1">
              {NAV.map(({ href, label, icon: Icon }) => {
                const active = pathname === href;
                return (
                  <SidebarMenuItem key={href}>
                    <SidebarMenuButton
                      isActive={active}
                      tooltip={label}
                      className={cn(!active && "text-muted-foreground")}
                      render={<Link href={href} aria-current={active ? "page" : undefined} onClick={() => setOpenMobile(false)} />}
                    >
                      <Icon />
                      <span>{label}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </nav>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="p-3 group-data-[collapsible=icon]:px-2.5">
        <UserMenu />
      </SidebarFooter>
    </Sidebar>
  );
}

function UserMenu() {
  const { name, email } = useAccount();
  const logout = useStore((s) => s.logout);
  const router = useRouter();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Tài khoản ${name}`}
        className="flex w-full cursor-pointer items-center gap-3 rounded-xl p-2 text-left transition-colors outline-none group-data-[collapsible=icon]:p-1 hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <Avatar className="size-8">
          <AvatarFallback className="bg-brand-soft text-xs font-semibold text-brand-ink">{initials(name)}</AvatarFallback>
        </Avatar>
        <span className="min-w-0 flex-1 group-data-[collapsible=icon]:hidden">
          <span className="block truncate text-sm font-semibold">{name}</span>
          <span className="block truncate text-xs text-muted-foreground">{email}</span>
        </span>
        <ChevronsUpDown className="size-4 text-muted-foreground group-data-[collapsible=icon]:hidden" aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent side="top" className="min-w-52">
        <DropdownMenuItem render={<Link href="/ho-so" />}><UserRound /> Hồ sơ</DropdownMenuItem>
        <DropdownMenuItem onClick={async () => {
            const sent = await logout();
            router.push("/");
            if (!sent) toast.warning("Đã đăng xuất, còn thay đổi chưa gửi được", { description: "Chúng vẫn ở trên máy này và sẽ được gửi khi bạn đăng nhập lại." });
          }}><LogOut /> Đăng xuất</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function Topbar() {
  const openAdd = useAddFood();
  const { isDemo } = useAccount();
  // Trang nhật ký có nút riêng, thêm vào đúng ngày đang xem.
  const ownButton = usePathname() === "/nhat-ky";
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-2 border-b bg-background px-4 sm:px-6">
      <SidebarTrigger className="-ml-2 text-muted-foreground" />
      {isDemo && (
        <p className="truncate text-sm text-muted-foreground">
          <span className="hidden sm:inline">Bạn đang xem dữ liệu mẫu. </span>
          <Link href="/dang-ky" className="font-semibold text-brand-ink underline-offset-4 hover:underline">Tạo tài khoản</Link>
        </p>
      )}
      <div className="ml-auto flex items-center gap-2">
        <ThemeToggle />
        {!ownButton && <Button onClick={() => openAdd()} className="hidden md:inline-flex"><Plus /> Thêm món</Button>}
      </div>
    </header>
  );
}

function BottomNav() {
  const pathname = usePathname();
  const openAdd = useAddFood();
  const item = (n: (typeof NAV)[number]) => {
    const active = pathname === n.href;
    return (
      <Link
        key={n.href}
        href={n.href}
        aria-current={active ? "page" : undefined}
        className={cn("flex flex-col items-center justify-center gap-1 rounded-lg text-[0.6875rem] font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring", active ? "text-brand-ink" : "text-muted-foreground")}
      >
        <n.icon className="size-5" aria-hidden />
        {n.short}
      </Link>
    );
  };
  return (
    <nav aria-label="Điều hướng nhanh" className="fixed inset-x-0 bottom-0 z-30 border-t bg-card pb-[env(safe-area-inset-bottom)] md:hidden">
      <div className="mx-auto grid h-16 max-w-md grid-cols-5 px-2">
        {item(NAV[0])}
        {item(NAV[1])}
        <button type="button" onClick={() => openAdd()} aria-label="Thêm món" className="grid cursor-pointer place-items-center outline-none">
          <span className="grid size-12 place-items-center rounded-xl bg-primary text-primary-foreground transition-transform active:scale-95"><Plus className="size-6" /></span>
        </button>
        {item(NAV[2])}
        {item(NAV[4])}
      </div>
    </nav>
  );
}

function ShellSkeleton() {
  return (
    <div className="flex min-h-dvh" role="status" aria-label="Đang tải dữ liệu">
      <div className="hidden w-64 border-r bg-sidebar p-4 md:block">
        <Skeleton className="h-9 w-36 rounded-md" />
        <div className="mt-8 space-y-3">{NAV.map((n) => <Skeleton key={n.href} className="h-9 rounded-lg" />)}</div>
      </div>
      <div className="flex-1">
        <div className="h-16 border-b" />
        <div className="mx-auto grid max-w-7xl gap-4 px-4 pt-6 sm:px-6 lg:grid-cols-3 lg:px-8">
          <Skeleton className="h-9 w-56 rounded-lg lg:col-span-3" />
          <Skeleton className="h-80 rounded-2xl lg:col-span-2" />
          <Skeleton className="h-80 rounded-2xl" />
          <Skeleton className="h-64 rounded-2xl lg:col-span-3" />
        </div>
      </div>
    </div>
  );
}
