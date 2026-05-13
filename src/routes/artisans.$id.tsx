import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { ProductCard, type ProductCardData } from "@/components/ProductCard";
import { MapPin, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/artisans/$id")({ component: ArtisanProfile });

function ArtisanProfile() {
  const { id } = Route.useParams();

  const { data: profile, isLoading } = useQuery({
    queryKey: ["artisan", id],
    queryFn: async () => {
      const { data } = await supabase.from("profiles").select("*").eq("id", id).maybeSingle();
      return data;
    },
  });

  const { data: products } = useQuery({
    queryKey: ["artisan-products", id],
    queryFn: async (): Promise<ProductCardData[]> => {
      const { data } = await supabase.from("products").select("id,title,price,category,city,images").eq("artisan_id", id);
      return (data ?? []).map((p: any) => ({ ...p, artisan_name: profile?.full_name }));
    },
    enabled: !!profile,
  });

  if (isLoading) return <div className="text-center py-20">جاري التحميل...</div>;
  if (!profile) return <div className="text-center py-20">الحرفي غير موجود.</div>;

  return (
    <div>
      <div className="bg-gradient-to-br from-clay/15 via-gold/10 to-olive/15 border-b border-border">
        <div className="max-w-5xl mx-auto px-6 py-12 flex flex-col sm:flex-row items-start gap-8">
          <div className="size-32 rounded-full bg-card overflow-hidden ring-4 ring-card shadow-xl shrink-0">
            {profile.avatar_url ? <img src={profile.avatar_url} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full grid place-items-center text-5xl">👤</div>}
          </div>
          <div className="flex-1">
            <h1 className="text-4xl font-bold mb-2">{profile.full_name}</h1>
            {profile.city && (
              <div className="flex items-center gap-1 text-muted-foreground mb-4">
                <MapPin className="h-4 w-4" />{profile.city}
              </div>
            )}
            {profile.bio && <p className="text-muted-foreground leading-relaxed mb-4 max-w-2xl">{profile.bio}</p>}
            {profile.skills && profile.skills.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-4">
                {profile.skills.map((s: string) => (
                  <span key={s} className="text-sm bg-clay/10 text-clay px-3 py-1 rounded-full font-semibold">{s}</span>
                ))}
              </div>
            )}
            {profile.phone && (
              <a href={`tel:${profile.phone}`}>
                <Button className="gap-2"><Phone className="h-4 w-4" />تواصل ({profile.phone})</Button>
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-12">
        {profile.gallery && profile.gallery.length > 0 && (
          <section className="mb-12">
            <h2 className="text-2xl font-bold mb-4">معرض الأعمال</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {profile.gallery.map((g: string, i: number) => (
                <div key={i} className="aspect-square rounded-xl overflow-hidden bg-muted">
                  <img src={g} alt="" className="w-full h-full object-cover hover:scale-105 transition-transform" />
                </div>
              ))}
            </div>
          </section>
        )}

        <section>
          <h2 className="text-2xl font-bold mb-4">المنتجات ({products?.length ?? 0})</h2>
          {products && products.length > 0 ? (
            <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6">
              {products.map((p) => <ProductCard key={p.id} p={p} />)}
            </div>
          ) : (
            <p className="text-muted-foreground">لا توجد منتجات حالياً.</p>
          )}
        </section>
      </div>
    </div>
  );
}
