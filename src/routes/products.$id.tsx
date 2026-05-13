import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Star, MapPin, Phone, MessageCircle } from "lucide-react";
import { CATEGORY_LABEL } from "@/lib/categories";
import { toast } from "sonner";

export const Route = createFileRoute("/products/$id")({ component: ProductDetail });

function ProductDetail() {
  const { id } = Route.useParams();
  const { user } = useAuth();
  const qc = useQueryClient();

  const { data: product, isLoading } = useQuery({
    queryKey: ["product", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("products")
        .select("*, profiles!products_artisan_id_fkey(id,full_name,city,phone,avatar_url,bio)")
        .eq("id", id)
        .maybeSingle();
      if (error) throw error;
      if (!data) throw notFound();
      return data;
    },
  });

  const { data: reviews } = useQuery({
    queryKey: ["reviews", id],
    queryFn: async () => {
      const { data } = await supabase
        .from("reviews")
        .select("*, profiles!reviews_reviewer_id_fkey(full_name,avatar_url)")
        .eq("product_id", id)
        .order("created_at", { ascending: false });
      return data ?? [];
    },
  });

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [activeImg, setActiveImg] = useState(0);

  if (isLoading) return <div className="text-center py-20">جاري التحميل...</div>;
  if (!product) return null;

  const avg = reviews && reviews.length > 0
    ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) { toast.error("سجل الدخول لإضافة تقييم"); return; }
    const { error } = await supabase.from("reviews").insert({
      product_id: id, artisan_id: product.artisan_id, reviewer_id: user.id, rating, comment,
    });
    if (error) toast.error(error.message);
    else {
      toast.success("شكراً على تقييمك");
      setComment(""); setRating(5);
      qc.invalidateQueries({ queryKey: ["reviews", id] });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <div className="grid lg:grid-cols-2 gap-12">
        <div>
          <div className="aspect-square rounded-3xl overflow-hidden bg-muted mb-3">
            {product.images?.[activeImg] ? (
              <img src={product.images[activeImg]} alt={product.title} className="w-full h-full object-cover" />
            ) : <div className="w-full h-full grid place-items-center text-6xl opacity-30">🏺</div>}
          </div>
          {product.images && product.images.length > 1 && (
            <div className="grid grid-cols-5 gap-2">
              {product.images.map((img, i) => (
                <button key={i} onClick={() => setActiveImg(i)}
                  className={`aspect-square rounded-lg overflow-hidden border-2 ${i === activeImg ? "border-clay" : "border-transparent"}`}>
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <div className="text-xs font-semibold text-clay bg-clay/10 inline-block px-3 py-1 rounded-full mb-3">
            {CATEGORY_LABEL[product.category]}
          </div>
          <h1 className="text-4xl font-bold mb-3">{product.title}</h1>
          {avg > 0 && (
            <div className="flex items-center gap-2 text-gold mb-4">
              <Star className="h-5 w-5 fill-current" />
              <span className="font-bold">{avg.toFixed(1)}</span>
              <span className="text-muted-foreground text-sm">({reviews?.length} تقييم)</span>
            </div>
          )}
          <div className="text-3xl font-bold text-clay mb-6">{product.price} د.أ</div>
          <p className="text-muted-foreground leading-relaxed mb-8 whitespace-pre-line">{product.description}</p>

          {product.profiles && (
            <Link to="/artisans/$id" params={{ id: product.profiles.id }}
              className="block bg-card border border-border rounded-2xl p-5 hover:border-clay transition-colors mb-6">
              <div className="flex items-center gap-4">
                <div className="size-14 rounded-full bg-muted overflow-hidden shrink-0">
                  {product.profiles.avatar_url ? (
                    <img src={product.profiles.avatar_url} alt="" className="w-full h-full object-cover" />
                  ) : <div className="w-full h-full grid place-items-center text-2xl">👤</div>}
                </div>
                <div className="flex-1">
                  <div className="font-bold">{product.profiles.full_name}</div>
                  {product.profiles.city && (
                    <div className="text-sm text-muted-foreground flex items-center gap-1 mt-0.5">
                      <MapPin className="h-3 w-3" />{product.profiles.city}
                    </div>
                  )}
                </div>
                <Button variant="outline" size="sm">عرض الملف</Button>
              </div>
            </Link>
          )}

          {product.profiles?.phone && (
            <a href={`tel:${product.profiles.phone}`}
              className="flex items-center justify-center gap-2 w-full bg-clay text-clay-foreground py-3 rounded-xl font-semibold hover:opacity-90 transition-opacity">
              <Phone className="h-4 w-4" />تواصل مع الحرفي
            </a>
          )}
        </div>
      </div>

      {/* Reviews */}
      <section className="mt-20 max-w-3xl">
        <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
          <MessageCircle className="h-6 w-6" />التقييمات والمراجعات
        </h2>

        {user && (
          <form onSubmit={submitReview} className="bg-card border border-border rounded-2xl p-6 mb-8 space-y-4">
            <div>
              <div className="font-semibold mb-2">تقييمك</div>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button key={n} type="button" onClick={() => setRating(n)}>
                    <Star className={`h-7 w-7 ${n <= rating ? "fill-gold text-gold" : "text-muted-foreground"}`} />
                  </button>
                ))}
              </div>
            </div>
            <Textarea placeholder="شاركنا رأيك بالمنتج..." value={comment} onChange={(e) => setComment(e.target.value)} required />
            <Button type="submit">نشر التقييم</Button>
          </form>
        )}

        <div className="space-y-4">
          {reviews && reviews.length > 0 ? reviews.map((r: any) => (
            <div key={r.id} className="bg-card border border-border rounded-2xl p-5">
              <div className="flex items-center gap-3 mb-2">
                <div className="size-10 rounded-full bg-muted overflow-hidden">
                  {r.profiles?.avatar_url ? <img src={r.profiles.avatar_url} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full grid place-items-center">👤</div>}
                </div>
                <div className="flex-1">
                  <div className="font-semibold">{r.profiles?.full_name || "زبون"}</div>
                  <div className="flex gap-0.5 text-gold">
                    {[1, 2, 3, 4, 5].map((n) => <Star key={n} className={`h-3.5 w-3.5 ${n <= r.rating ? "fill-current" : "opacity-30"}`} />)}
                  </div>
                </div>
              </div>
              <p className="text-muted-foreground">{r.comment}</p>
            </div>
          )) : <p className="text-muted-foreground text-center py-8">لا توجد تقييمات بعد. كن أول من يقيّم!</p>}
        </div>
      </section>
    </div>
  );
}
