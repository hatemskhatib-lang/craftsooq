import logo from "@/assets/logo.png";

export function Footer() {
  return (
    <footer className="mt-auto bg-night text-sand/80 py-12 px-6">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-8 items-center justify-between">
        <div className="flex items-center gap-3">
          <img src={logo} alt="كرفت سوق" className="h-12 w-12 object-contain bg-sand/10 rounded-full p-1" />
          <div>
            <div className="font-bold text-sand">كرفت سوق</div>
            <div className="text-xs text-sand/60">سوق الحرف اليدوية الأردنية</div>
          </div>
        </div>
        <p className="text-sm text-sand/60 italic max-w-md text-center">
          نمكّن الحرفيين العرب في العصر الرقمي. صنع بحب من قلب الأردن.
        </p>
        <div className="text-xs text-sand/40">© ٢٠٢٦ كرفت سوق</div>
      </div>
    </footer>
  );
}
