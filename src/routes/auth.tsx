import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth, type AppRole } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { toast } from "sonner";
import logo from "@/assets/logo.png";

export const Route = createFileRoute("/auth")({
  validateSearch: (s: Record<string, unknown>) => ({
    mode: (s.mode === "signup" ? "signup" : "login") as "signup" | "login",
  }),
  component: AuthPage,
});

function AuthPage() {
  const { mode } = Route.useSearch();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [isSignup, setIsSignup] = useState(mode === "signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState<AppRole>("customer");
  const [loading, setLoading] = useState(false);

  useEffect(() => { if (user) navigate({ to: "/dashboard" }); }, [user, navigate]);
  useEffect(() => { setIsSignup(mode === "signup"); }, [mode]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isSignup) {
        const { error } = await supabase.auth.signUp({
          email, password,
          options: {
            emailRedirectTo: `${window.location.origin}/dashboard`,
            data: { full_name: fullName, role },
          },
        });
        if (error) throw error;
        toast.success("تم إنشاء الحساب بنجاح! أهلاً بك في كرفت سوق");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        toast.success("أهلاً بعودتك");
      }
    } catch (err: any) {
      toast.error(err.message || "حدث خطأ، حاول مرة أخرى");
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-[calc(100vh-200px)] flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-md bg-card rounded-3xl border border-border p-8 shadow-xl">
        <div className="text-center mb-8">
          <img src={logo} alt="كرفت سوق" className="h-16 w-16 mx-auto mb-3" />
          <h1 className="text-2xl font-bold">{isSignup ? "إنشاء حساب جديد" : "تسجيل الدخول"}</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {isSignup ? "انضم لمجتمع الحرفيين الأردني" : "أهلاً بعودتك إلى كرفت سوق"}
          </p>
        </div>

        <form onSubmit={submit} className="space-y-4">
          {isSignup && (
            <>
              <div>
                <Label htmlFor="name">الاسم الكامل</Label>
                <Input id="name" required value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="مثال: أحمد الحجاوي" />
              </div>
              <div>
                <Label className="mb-2 block">نوع الحساب</Label>
                <RadioGroup value={role} onValueChange={(v) => setRole(v as AppRole)} className="grid grid-cols-3 gap-2">
                  {([
                    ["customer", "زبون", "🛍️"],
                    ["craftsman", "حرفي", "🪵"],
                    ["company", "شركة", "🏢"],
                  ] as const).map(([val, label, emoji]) => (
                    <label key={val} className={`cursor-pointer border-2 rounded-xl p-3 text-center transition-all ${role === val ? "border-clay bg-clay/5" : "border-border hover:border-clay/30"}`}>
                      <RadioGroupItem value={val} className="sr-only" />
                      <div className="text-2xl mb-1">{emoji}</div>
                      <div className="text-sm font-semibold">{label}</div>
                    </label>
                  ))}
                </RadioGroup>
              </div>
            </>
          )}
          <div>
            <Label htmlFor="email">البريد الإلكتروني</Label>
            <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} dir="ltr" />
          </div>
          <div>
            <Label htmlFor="password">كلمة المرور</Label>
            <Input id="password" type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} dir="ltr" />
          </div>
          <Button type="submit" className="w-full" size="lg" disabled={loading}>
            {loading ? "..." : isSignup ? "إنشاء الحساب" : "دخول"}
          </Button>
        </form>

        <div className="text-center mt-6 text-sm text-muted-foreground">
          {isSignup ? "لديك حساب بالفعل؟ " : "لا تملك حساب؟ "}
          <Link
            to="/auth"
            search={{ mode: isSignup ? "login" : "signup" }}
            className="text-clay font-semibold hover:underline"
          >
            {isSignup ? "تسجيل الدخول" : "إنشاء حساب"}
          </Link>
        </div>
      </div>
    </div>
  );
}
