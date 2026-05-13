import { Link } from "@tanstack/react-router";
import logo from "@/assets/logo.png";
import { Button } from "@/components/ui/button";
import { useAuth, ROLE_LABEL } from "@/lib/auth";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LogOut, User as UserIcon, Plus, LayoutDashboard } from "lucide-react";

export function Header() {
  const { user, role, signOut } = useAuth();
  return (
    <nav className="sticky top-0 z-50 bg-sand/85 backdrop-blur-md border-b border-border">
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-3 shrink-0">
          <img src={logo} alt="كرفت سوق" className="h-12 w-12 object-contain" />
          <div className="hidden sm:flex flex-col leading-tight">
            <span className="text-lg font-bold text-clay tracking-tight">كرفت سوق</span>
            <span className="text-[10px] tracking-[0.2em] text-muted-foreground">CRAFTSOOQ</span>
          </div>
        </Link>

        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-foreground/70">
          <Link to="/products" className="hover:text-clay transition-colors" activeProps={{ className: "text-clay" }}>
            المنتجات
          </Link>
          <Link to="/artisans" className="hover:text-clay transition-colors" activeProps={{ className: "text-clay" }}>
            الحرفيون
          </Link>
          <Link to="/about" className="hover:text-clay transition-colors" activeProps={{ className: "text-clay" }}>
            عن المنصة
          </Link>
        </div>

        <div className="flex items-center gap-2">
          {!user ? (
            <>
              <Button asChild variant="ghost" size="sm">
                <Link to="/auth">تسجيل الدخول</Link>
              </Button>
              <Button asChild size="sm">
                <Link to="/auth" search={{ mode: "signup" } as never}>إنشاء حساب</Link>
              </Button>
            </>
          ) : (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2">
                  <UserIcon className="h-4 w-4" />
                  <span className="hidden sm:inline">حسابي</span>
                  {role && <span className="text-[10px] bg-clay/10 text-clay px-2 py-0.5 rounded-full">{ROLE_LABEL[role]}</span>}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="min-w-52">
                <DropdownMenuItem asChild>
                  <Link to="/dashboard"><LayoutDashboard className="ml-2 h-4 w-4" />لوحة التحكم</Link>
                </DropdownMenuItem>
                {role === "craftsman" && (
                  <DropdownMenuItem asChild>
                    <Link to="/sell"><Plus className="ml-2 h-4 w-4" />إضافة منتج</Link>
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={signOut}>
                  <LogOut className="ml-2 h-4 w-4" />تسجيل الخروج
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>
    </nav>
  );
}
