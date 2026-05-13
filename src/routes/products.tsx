import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CATEGORIES, type Category } from "@/lib/categories";
import { ProductCard, type ProductCardData } from "@/components/ProductCard";
import { Search } from "lucide-react";

export const Route = createFileRoute("/products")({
  validateSearch: (s: Record<string, unknown>) => ({
    category: (s.category as Category) || undefined,
    q: (s.q as string) || "",
  }),
  component: Browse,
});

function Browse() {
  const { category, q } = Route.useSearch();
  const navigate = Route.useNavigate();
  const [search, setSearch] = useState(q);

  const { data, isLoading } = useQuery({
    queryKey: ["products", category, q],
    queryFn: async (): Promise<ProductCardData[]> => {
      let query = supabase
        .from("products")
        .select("id,title,price,category,city,images,profiles!products_artisan_id_fkey(full_name)")
        .order("created_at", { ascending: false });
      if (category) query = query.eq("category", category);
      if (q) query = query.ilike("title", `%${q}%`);
      const { data } = await query;
      return (data ?? []).map((p: any) => ({ ...p, artisan_name: p.profiles?.full_name }));
    },
  });

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">سوق المنتجات</h1>
        <p className="text-muted-foreground">اكتشف القطع الأصيلة المصنوعة يدوياً</p>
      </div>

      <form
        onSubmit={(e) => { e.preventDefault(); navigate({ search: (s) => ({ ...s, q: search }) }); }}
        className="flex gap-2 mb-6"
      >
        <div className="relative flex-1">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="ابحث عن منتج..." className="pr-10" />
        </div>
        <Button type="submit">بحث</Button>
      </form>

      <div className="flex gap-2 flex-wrap mb-8">
        <Link
          to="/products"
          search={{ q }}
          className={`px-4 py-2 rounded-full text-sm font-semibold border-2 transition-all ${!category ? "border-clay bg-clay text-clay-foreground" : "border-border hover:border-clay"}`}
        >
          الكل
        </Link>
        {CATEGORIES.map((c) => (
          <Link
            key={c.value}
            to="/products"
            search={{ category: c.value, q }}
            className={`px-4 py-2 rounded-full text-sm font-semibold border-2 transition-all ${category === c.value ? "border-clay bg-clay text-clay-foreground" : "border-border hover:border-clay"}`}
          >
            {c.emoji} {c.label}
          </Link>
        ))}
      </div>

      {isLoading ? (
        <div className="text-center py-16 text-muted-foreground">جاري التحميل...</div>
      ) : !data || data.length === 0 ? (
        <div className="text-center py-16 border-2 border-dashed border-border rounded-2xl">
          <p className="text-muted-foreground">لا توجد منتجات مطابقة.</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {data.map((p) => <ProductCard key={p.id} p={p} />)}
        </div>
      )}
    </div>
  );
}
