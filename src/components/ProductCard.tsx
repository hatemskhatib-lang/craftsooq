import { Link } from "@tanstack/react-router";
import { Star } from "lucide-react";
import { CATEGORY_LABEL, type Category } from "@/lib/categories";

export interface ProductCardData {
  id: string;
  title: string;
  price: number;
  category: Category;
  city: string;
  images: string[];
  artisan_name?: string;
  rating?: number;
  reviews_count?: number;
}

export function ProductCard({ p }: { p: ProductCardData }) {
  const img = p.images?.[0];
  return (
    <Link
      to="/products/$id"
      params={{ id: p.id }}
      className="group block bg-card rounded-2xl overflow-hidden border border-border hover:shadow-xl hover:-translate-y-0.5 transition-all"
    >
      <div className="aspect-[4/5] bg-muted overflow-hidden relative">
        {img ? (
          <img src={img} alt={p.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        ) : (
          <div className="w-full h-full grid place-items-center text-4xl opacity-30">🏺</div>
        )}
        <span className="absolute top-3 right-3 bg-sand/90 backdrop-blur text-[11px] font-semibold px-2.5 py-1 rounded-full text-clay">
          {CATEGORY_LABEL[p.category]}
        </span>
      </div>
      <div className="p-4 space-y-2">
        <div className="flex justify-between items-start gap-2">
          <h3 className="font-semibold text-base leading-tight group-hover:text-clay transition-colors line-clamp-2">{p.title}</h3>
          <span className="font-bold text-clay shrink-0">{p.price} د.أ</span>
        </div>
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>{p.artisan_name ?? ""} {p.city && `· ${p.city}`}</span>
          {p.rating ? (
            <div className="flex items-center gap-1 text-gold">
              <Star className="h-3 w-3 fill-current" />
              <span className="font-semibold">{p.rating.toFixed(1)}</span>
            </div>
          ) : null}
        </div>
      </div>
    </Link>
  );
}
