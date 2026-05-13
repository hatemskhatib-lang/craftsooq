import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { CATEGORIES } from "@/lib/categories";
import { ProductCard, type ProductCardData } from "@/components/ProductCard";
import logo from "@/assets/logo.png";
import { ArrowLeft, Sparkles, Hammer, Building2, ShoppingBag } from "lucide-react";

export const Route = createFileRoute("/")({ component: Index });

function Index() {
  const { data: products } = useQuery({
    queryKey: ["featured-products"],
    queryFn: async (): Promise<ProductCardData[]> => {
      const { data } = await supabase
        .from("products")
        .select("id,title,price,category,city,images,profiles!products_artisan_id_fkey(full_name)")
        .order("created_at", { ascending: false })
        .limit(6);
      return (data ?? []).map((p: any) => ({
        ...p,
        artisan_name: p.profiles?.full_name,
      }));
    },
  });

  return (
    <div>
      {/* Hero */}
      <header className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 opacity-[0.04]" style={{
          backgroundImage: "radial-gradient(var(--clay) 1.5px, transparent 1.5px)",
          backgroundSize: "32px 32px",
        }} />
        <div className="max-w-7xl mx-auto px-6 py-20 lg:py-28 grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <div className="inline-flex items-center gap-2 bg-clay/10 text-clay px-3 py-1.5 rounded-full text-xs font-semibold mb-6">
              <Sparkles className="h-3.5 w-3.5" /> منصة الحرف الأردنية الأولى
            </div>
            <h1 className="text-5xl lg:text-6xl font-bold leading-[1.15] mb-6 text-balance">
              جسّد <span className="text-clay">التراث العربي</span><br />بلمسة عصرية
            </h1>
            <p className="text-lg text-muted-foreground mb-10 leading-relaxed max-w-xl">
              نربط أمهر الحرفيين في الأردن والعالم العربي بالشركات والزبائن الباحثين عن قطع فريدة مصنوعة بحب وإتقان.
            </p>
            <div className="flex flex-wrap gap-3 mb-10">
              <Button asChild size="lg" className="text-base">
                <Link to="/products">تسوّق المنتجات <ArrowLeft className="mr-1 h-4 w-4" /></Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="text-base">
                <Link to="/artisans">تصفح الحرفيين</Link>
              </Button>
            </div>
            <div className="flex gap-4">
              <div className="bg-card p-5 rounded-2xl shadow-sm border flex-1">
                <div className="text-clay font-bold text-2xl">+١٥٠٠</div>
                <div className="text-muted-foreground text-sm">حرفي مبدع</div>
              </div>
              <div className="bg-card p-5 rounded-2xl shadow-sm border flex-1">
                <div className="text-olive font-bold text-2xl">+٤٠٠</div>
                <div className="text-muted-foreground text-sm">شركة شريكة</div>
              </div>
              <div className="bg-card p-5 rounded-2xl shadow-sm border flex-1 hidden sm:block">
                <div className="text-gold font-bold text-2xl">+٨٠٠٠</div>
                <div className="text-muted-foreground text-sm">قطعة يدوية</div>
              </div>
            </div>
          </div>
          <div className="relative">
            <div className="aspect-square rounded-[2rem] bg-gradient-to-br from-clay/20 via-gold/20 to-olive/20 p-8 flex items-center justify-center">
              <img src={logo} alt="كرفت سوق" className="w-full max-w-md drop-shadow-2xl" />
            </div>
            <div className="absolute -bottom-6 -right-6 bg-gold text-night p-6 rounded-2xl shadow-xl hidden md:block">
              <div className="font-bold text-lg">صناعة يدوية ١٠٠٪</div>
              <div className="text-sm opacity-80">جودة من قلب الأردن</div>
            </div>
          </div>
        </div>
      </header>

      {/* Categories */}
      <section className="py-16 bg-card border-y border-border">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex justify-between items-end mb-10">
            <div>
              <h2 className="text-3xl font-bold mb-2">تصنيفات الحرف</h2>
              <p className="text-muted-foreground">اكتشف القطع الأصيلة من كل مدينة أردنية</p>
            </div>
            <Link to="/products" className="text-clay font-semibold border-b-2 border-clay/20 hover:border-clay transition-colors">عرض الكل</Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {CATEGORIES.map((c) => (
              <Link
                key={c.value}
                to="/products"
                search={{ category: c.value } as never}
                className="group bg-background hover:bg-clay/5 border border-border rounded-2xl p-6 text-center transition-all hover:-translate-y-0.5"
              >
                <div className="text-4xl mb-3">{c.emoji}</div>
                <div className="font-semibold group-hover:text-clay transition-colors">{c.label}</div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-20 max-w-7xl mx-auto px-6">
        <div className="mb-10">
          <h2 className="text-3xl font-bold mb-2">قطع مختارة بعناية</h2>
          <p className="text-muted-foreground">أحدث المنتجات من حرفيي المنصة</p>
        </div>
        {products && products.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((p) => <ProductCard key={p.id} p={p} />)}
          </div>
        ) : (
          <div className="text-center py-16 border-2 border-dashed border-border rounded-2xl">
            <p className="text-muted-foreground mb-4">لا توجد منتجات بعد. كن أول حرفي ينضم!</p>
            <Button asChild><Link to="/auth" search={{ mode: "signup" } as never}>سجل كحرفي</Link></Button>
          </div>
        )}
      </section>

      {/* How it works */}
      <section className="py-20 bg-night text-sand px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-3">كيف نجمع التراث بالسوق؟</h2>
            <p className="text-sand/60">منصة واحدة لثلاثة أدوار متكاملة</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: Hammer, title: "للحرفيين", desc: "افتح متجرك الرقمي، اعرض مهاراتك، وتواصل مع زبائن من كافة أنحاء العالم.", color: "text-gold" },
              { icon: Building2, title: "للشركات", desc: "ابحث عن حرفيين للمشاريع الكبرى، الهدايا المؤسسية، والتصاميم المخصصة.", color: "text-olive" },
              { icon: ShoppingBag, title: "للزبائن", desc: "تسوّق قطعاً فريدة تدعم الاقتصاد المحلي وتحافظ على الهوية الأردنية.", color: "text-clay" },
            ].map((item) => (
              <div key={item.title} className="text-center space-y-4 p-6 rounded-2xl bg-sand/5 border border-sand/10">
                <div className={`mx-auto size-16 bg-sand/10 rounded-2xl grid place-items-center ${item.color}`}>
                  <item.icon className="size-7" />
                </div>
                <h3 className="text-2xl font-bold">{item.title}</h3>
                <p className="text-sand/70 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
          <div className="text-center mt-12">
            <Button asChild size="lg" variant="secondary" className="text-base">
              <Link to="/auth" search={{ mode: "signup" } as never}>ابدأ الآن مجاناً</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
