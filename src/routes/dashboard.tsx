import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth, ROLE_LABEL } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Plus, Trash2, Upload } from "lucide-react";

export const Route = createFileRoute("/dashboard")({ component: Dashboard });

function Dashboard() {
  const { user, role, loading } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();

  useEffect(() => { if (!loading && !user) navigate({ to: "/auth" }); }, [user, loading, navigate]);

  const { data: profile } = useQuery({
    queryKey: ["my-profile", user?.id],
    queryFn: async () => {
      const { data } = await supabase.from("profiles").select("*").eq("id", user!.id).maybeSingle();
      return data;
    },
    enabled: !!user,
  });

  const { data: products } = useQuery({
    queryKey: ["my-products", user?.id],
    queryFn: async () => {
      const { data } = await supabase.from("products").select("*").eq("artisan_id", user!.id).order("created_at", { ascending: false });
      return data ?? [];
    },
    enabled: !!user && role === "craftsman",
  });

  const [fullName, setFullName] = useState("");
  const [bio, setBio] = useState("");
  const [city, setCity] = useState("");
  const [phone, setPhone] = useState("");
  const [skills, setSkills] = useState("");
  const [companyName, setCompanyName] = useState("");

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || "");
      setBio(profile.bio || "");
      setCity(profile.city || "");
      setPhone(profile.phone || "");
      setSkills((profile.skills || []).join("، "));
      setCompanyName(profile.company_name || "");
    }
  }, [profile]);

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabase.from("profiles").update({
      full_name: fullName, bio, city, phone, company_name: companyName || null,
      skills: skills.split(/[،,]/).map((s) => s.trim()).filter(Boolean),
    }).eq("id", user!.id);
    if (error) toast.error(error.message);
    else { toast.success("تم حفظ الملف الشخصي"); qc.invalidateQueries({ queryKey: ["my-profile", user!.id] }); }
  };

  const uploadAvatar = async (file: File) => {
    const path = `${user!.id}/avatar-${Date.now()}.${file.name.split(".").pop()}`;
    const { error } = await supabase.storage.from("avatars").upload(path, file, { upsert: true });
    if (error) return toast.error(error.message);
    const { data } = supabase.storage.from("avatars").getPublicUrl(path);
    await supabase.from("profiles").update({ avatar_url: data.publicUrl }).eq("id", user!.id);
    qc.invalidateQueries({ queryKey: ["my-profile", user!.id] });
    toast.success("تم تحديث الصورة");
  };

  const uploadGallery = async (files: FileList) => {
    const urls: string[] = [];
    for (const f of Array.from(files)) {
      const path = `${user!.id}/g-${Date.now()}-${f.name}`;
      const { error } = await supabase.storage.from("gallery").upload(path, f);
      if (error) { toast.error(error.message); continue; }
      const { data } = supabase.storage.from("gallery").getPublicUrl(path);
      urls.push(data.publicUrl);
    }
    if (urls.length) {
      await supabase.from("profiles").update({ gallery: [...(profile?.gallery || []), ...urls] }).eq("id", user!.id);
      qc.invalidateQueries({ queryKey: ["my-profile", user!.id] });
      toast.success(`تم رفع ${urls.length} صورة`);
    }
  };

  const deleteProduct = async (id: string) => {
    if (!confirm("حذف المنتج نهائياً؟")) return;
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) toast.error(error.message);
    else { toast.success("تم الحذف"); qc.invalidateQueries({ queryKey: ["my-products", user!.id] }); }
  };

  if (loading || !user) return <div className="text-center py-20">جاري التحميل...</div>;

  return (
    <div className="max-w-5xl mx-auto px-6 py-12">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">لوحة التحكم</h1>
          <p className="text-muted-foreground mt-1">
            مرحباً {profile?.full_name || user.email} · {role && ROLE_LABEL[role]}
          </p>
        </div>
        {role === "craftsman" && (
          <Button asChild><Link to="/sell"><Plus className="ml-1 h-4 w-4" />إضافة منتج</Link></Button>
        )}
      </div>

      <Tabs defaultValue="profile" dir="rtl">
        <TabsList>
          <TabsTrigger value="profile">الملف الشخصي</TabsTrigger>
          {role === "craftsman" && <TabsTrigger value="products">منتجاتي ({products?.length ?? 0})</TabsTrigger>}
          {role === "craftsman" && <TabsTrigger value="gallery">معرض الصور</TabsTrigger>}
        </TabsList>

        <TabsContent value="profile" className="mt-6">
          <form onSubmit={saveProfile} className="bg-card rounded-2xl border border-border p-6 space-y-4">
            <div className="flex items-center gap-6 pb-4 border-b">
              <div className="size-20 rounded-full bg-muted overflow-hidden">
                {profile?.avatar_url ? <img src={profile.avatar_url} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full grid place-items-center text-3xl">👤</div>}
              </div>
              <label className="cursor-pointer">
                <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && uploadAvatar(e.target.files[0])} />
                <Button type="button" variant="outline" asChild><span><Upload className="ml-1 h-4 w-4" />تغيير الصورة</span></Button>
              </label>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div><Label>الاسم الكامل</Label><Input value={fullName} onChange={(e) => setFullName(e.target.value)} /></div>
              <div><Label>المدينة</Label><Input value={city} onChange={(e) => setCity(e.target.value)} placeholder="عمان، الكرك، إربد..." /></div>
              <div><Label>الهاتف</Label><Input value={phone} onChange={(e) => setPhone(e.target.value)} dir="ltr" /></div>
              {role === "company" && (
                <div><Label>اسم الشركة</Label><Input value={companyName} onChange={(e) => setCompanyName(e.target.value)} /></div>
              )}
            </div>
            <div><Label>نبذة عنك</Label><Textarea rows={4} value={bio} onChange={(e) => setBio(e.target.value)} placeholder="اكتب عن خبرتك ومهاراتك..." /></div>
            {role === "craftsman" && (
              <div>
                <Label>المهارات (افصل بفاصلة)</Label>
                <Input value={skills} onChange={(e) => setSkills(e.target.value)} placeholder="نجارة، نقش على خشب، فسيفساء" />
              </div>
            )}
            <Button type="submit">حفظ التعديلات</Button>
          </form>
        </TabsContent>

        {role === "craftsman" && (
          <TabsContent value="products" className="mt-6">
            <div className="space-y-3">
              {!products || products.length === 0 ? (
                <div className="text-center py-12 border-2 border-dashed border-border rounded-2xl">
                  <p className="text-muted-foreground mb-4">لم تضف أي منتجات بعد.</p>
                  <Button asChild><Link to="/sell">أضف أول منتج</Link></Button>
                </div>
              ) : products.map((p: any) => (
                <div key={p.id} className="bg-card border border-border rounded-2xl p-4 flex items-center gap-4">
                  <div className="size-16 rounded-lg bg-muted overflow-hidden shrink-0">
                    {p.images?.[0] ? <img src={p.images[0]} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full grid place-items-center text-2xl">🏺</div>}
                  </div>
                  <div className="flex-1">
                    <Link to="/products/$id" params={{ id: p.id }} className="font-semibold hover:text-clay">{p.title}</Link>
                    <div className="text-sm text-muted-foreground">{p.price} د.أ</div>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => deleteProduct(p.id)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              ))}
            </div>
          </TabsContent>
        )}

        {role === "craftsman" && (
          <TabsContent value="gallery" className="mt-6">
            <div className="bg-card border border-border rounded-2xl p-6">
              <label className="cursor-pointer block mb-4">
                <input type="file" multiple accept="image/*" className="hidden" onChange={(e) => e.target.files && uploadGallery(e.target.files)} />
                <Button type="button" variant="outline" asChild><span><Upload className="ml-1 h-4 w-4" />رفع صور للمعرض</span></Button>
              </label>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                {(profile?.gallery || []).map((g: string, i: number) => (
                  <div key={i} className="aspect-square rounded-lg overflow-hidden bg-muted">
                    <img src={g} alt="" className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
              {(!profile?.gallery || profile.gallery.length === 0) && (
                <p className="text-muted-foreground text-center py-8">لا توجد صور بعد.</p>
              )}
            </div>
          </TabsContent>
        )}
      </Tabs>
    </div>
  );
}
