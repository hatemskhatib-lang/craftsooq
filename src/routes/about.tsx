import { createFileRoute, Link } from "@tanstack/react-router";
import { Hammer, Building2, ShoppingBag, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "عن المنصة — كرفت سوق" },
      { name: "description", content: "تعرّف على رسالة كرفت سوق في تمكين الحرفيين الأردنيين والعرب." },
    ],
  }),
  component: About,
});

function About() {
  return (
    <div className="max-w-4xl mx-auto px-6 py-16">
      <div className="text-center mb-12">
        <div className="inline-flex items-center gap-2 bg-clay/10 text-clay px-3 py-1.5 rounded-full text-xs font-semibold mb-4">
          <Sparkles className="h-3.5 w-3.5" />رسالتنا
        </div>
        <h1 className="text-5xl font-bold mb-4">نحيي التراث، نمكّن الحرفي</h1>
        <p className="text-lg text-muted-foreground leading-relaxed">
          كرفت سوق منصة عربية تربط الحرفيين الأردنيين بأسواق العالم. نؤمن أن كل قطعة يدوية تحمل قصة، وكل حرفي يستحق منصة تليق بإبداعه.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-6 mb-16">
        {[
          { icon: Hammer, title: "للحرفيين", text: "افتح متجرك الرقمي مجاناً، اعرض مهاراتك، وانمو مع منصة تفهم تراثك." },
          { icon: Building2, title: "للشركات", text: "اعثر على شركاء حرفيين موثوقين للمشاريع، الهدايا، والتصاميم المخصصة." },
          { icon: ShoppingBag, title: "للزبائن", text: "اقتنِ قطعاً فريدة من قلب الأردن، تدعم بها الاقتصاد المحلي." },
        ].map((b) => (
          <div key={b.title} className="bg-card border border-border rounded-2xl p-6 text-center">
            <div className="size-14 mx-auto bg-clay/10 text-clay rounded-2xl grid place-items-center mb-4">
              <b.icon className="size-6" />
            </div>
            <h3 className="font-bold text-lg mb-2">{b.title}</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">{b.text}</p>
          </div>
        ))}
      </div>

      <div className="bg-night text-sand rounded-3xl p-12 text-center">
        <h2 className="text-3xl font-bold mb-3">انضم إلى المجتمع</h2>
        <p className="text-sand/70 mb-6 max-w-xl mx-auto">سواء كنت حرفياً، شركة، أو محباً للتراث، مكانك معنا.</p>
        <Button asChild size="lg" variant="secondary">
          <Link to="/auth" search={{ mode: "signup" } as never}>أنشئ حسابك الآن</Link>
        </Button>
      </div>
    </div>
  );
}
