import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { MapPin, Search } from "lucide-react";

export const Route = createFileRoute("/artisans")({
  validateSearch: (s: Record<string, unknown>) => ({ q: (s.q as string) || "" }),
  component: Artisans,
});

function Artisans() {
  const { q } = Route.useSearch();
  const navigate = Route.useNavigate();
  const [search, setSearch] = useState(q);

  const { data, isLoading } = useQuery({
    queryKey: ["artisans", q],
    queryFn: async () => {
      const { data: roles } = await supabase.from("user_roles").select("user_id").eq("role", "craftsman");
      const ids = (roles ?? []).map((r) => r.user_id);
      if (ids.length === 0) return [];
      let query = supabase.from("profiles").select("*").in("id", ids);
      if (q) query = query.or(`full_name.ilike.%${q}%,city.ilike.%${q}%,bio.ilike.%${q}%`);
      const { data } = await query;
      return data ?? [];
    },
  });

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">الحرفيون</h1>
        <p className="text-muted-foreground">تواصل مع أمهر الحرفيين في الأردن والعالم العربي</p>
      </div>

      <form
        onSubmit={(e) => { e.preventDefault(); navigate({ search: { q: search } }); }}
        className="flex gap-2 mb-8 max-w-xl"
      >
        <div className="relative flex-1">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="ابحث بالاسم، المدينة، أو المهارة..." className="pr-10" />
        </div>
        <Button type="submit">بحث</Button>
      </form>

      {isLoading ? (
        <div className="text-center py-16 text-muted-foreground">جاري التحميل...</div>
      ) : !data || data.length === 0 ? (
        <div className="text-center py-16 border-2 border-dashed border-border rounded-2xl">
          <p className="text-muted-foreground">لا يوجد حرفيون بعد.</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {data.map((a) => (
            <Link key={a.id} to="/artisans/$id" params={{ id: a.id }}
              className="bg-card rounded-2xl border border-border p-6 hover:shadow-xl hover:-translate-y-0.5 transition-all">
              <div className="flex items-start gap-4 mb-4">
                <div className="size-16 rounded-full bg-muted overflow-hidden ring-4 ring-background shrink-0">
                  {a.avatar_url ? <img src={a.avatar_url} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full grid place-items-center text-2xl">👤</div>}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-lg">{a.full_name || "حرفي"}</h3>
                  {a.city && (
                    <div className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                      <MapPin className="h-3 w-3" />{a.city}
                    </div>
                  )}
                </div>
              </div>
              {a.bio && <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{a.bio}</p>}
              {a.skills && a.skills.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {a.skills.slice(0, 4).map((s: string) => (
                    <span key={s} className="text-xs bg-muted px-2 py-1 rounded-full">{s}</span>
                  ))}
                </div>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
