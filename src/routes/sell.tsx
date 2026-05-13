import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { CATEGORIES, type Category } from "@/lib/categories";
import { toast } from "sonner";
import { Upload, X } from "lucide-react";

export const Route = createFileRoute("/sell")({ component: Sell });

function Sell() {
  const { user, role, loading } = useAuth();
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState<Category>("heritage");
  const [city, setCity] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && !user) navigate({ to: "/auth" });
    if (!loading && user && role && role !== "craftsman") {
      toast.error("هذه الصفحة مخصصة للحرفيين فقط");
      navigate({ to: "/dashboard" });
    }
  }, [user, role, loading, navigate]);

  const upload = async (files: FileList) => {
    setUploading(true);
    const urls: string[] = [];
    for (const f of Array.from(files)) {
      const path = `${user!.id}/${Date.now()}-${f.name}`;
      const { error } = await supabase.storage.from("products").upload(path, f);
      if (error) { toast.error(error.message); continue; }
      const { data } = supabase.storage.from("products").getPublicUrl(path);
      urls.push(data.publicUrl);
    }
    setImages((prev) => [...prev, ...urls]);
    setUploading(false);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const { data, error } = await supabase.from("products").insert({
      artisan_id: user!.id,
      title, description, price: parseFloat(price), category, city, images,
    }).select().single();
    setSubmitting(false);
    if (error) return toast.error(error.message);
    toast.success("تم نشر المنتج بنجاح");
    navigate({ to: "/products/$id", params: { id: data.id } });
  };

  if (loading || !user) return <div className="text-center py-20">جاري التحميل...</div>;

  return (
    <div className="max-w-2xl mx-auto px-6 py-12">
      <h1 className="text-3xl font-bold mb-2">إضافة منتج جديد</h1>
      <p className="text-muted-foreground mb-8">شارك إبداعك مع آلاف الزبائن</p>

      <form onSubmit={submit} className="bg-card border border-border rounded-2xl p-6 space-y-4">
        <div>
          <Label>عنوان المنتج</Label>
          <Input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="دلة قهوة نحاسية مطروقة" />
        </div>
        <div>
          <Label>الوصف</Label>
          <Textarea required rows={5} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="اشرح تفاصيل المنتج، المواد، الحجم، وقصة الصنع..." />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label>السعر (د.أ)</Label>
            <Input required type="number" step="0.01" min="0" value={price} onChange={(e) => setPrice(e.target.value)} dir="ltr" />
          </div>
          <div>
            <Label>المدينة</Label>
            <Input value={city} onChange={(e) => setCity(e.target.value)} placeholder="عمان" />
          </div>
        </div>
        <div>
          <Label>التصنيف</Label>
          <Select value={category} onValueChange={(v) => setCategory(v as Category)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {CATEGORIES.map((c) => <SelectItem key={c.value} value={c.value}>{c.emoji} {c.label}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label className="block mb-2">صور المنتج</Label>
          <div className="grid grid-cols-4 gap-2 mb-3">
            {images.map((src, i) => (
              <div key={i} className="relative aspect-square rounded-lg overflow-hidden bg-muted">
                <img src={src} alt="" className="w-full h-full object-cover" />
                <button type="button" onClick={() => setImages(images.filter((_, j) => j !== i))}
                  className="absolute top-1 left-1 bg-background/80 rounded-full p-1 hover:bg-destructive hover:text-destructive-foreground">
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
            <label className="aspect-square rounded-lg border-2 border-dashed border-border hover:border-clay cursor-pointer grid place-items-center text-muted-foreground">
              <input type="file" multiple accept="image/*" className="hidden"
                onChange={(e) => e.target.files && upload(e.target.files)} disabled={uploading} />
              <Upload className="h-5 w-5" />
            </label>
          </div>
          {uploading && <p className="text-xs text-muted-foreground">جاري الرفع...</p>}
        </div>

        <Button type="submit" className="w-full" size="lg" disabled={submitting || images.length === 0}>
          {submitting ? "..." : "نشر المنتج"}
        </Button>
      </form>
    </div>
  );
}
