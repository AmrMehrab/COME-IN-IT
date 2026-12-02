import { useLocation } from "wouter";
import { ArrowLeft, CheckCircle2, LockKeyhole, LogOut, ShieldAlert } from "lucide-react";

import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { getKycDisplayState } from "@/lib/onboarding-status";

const statusCopy = {
  not_started: "لم يبدأ التحقق",
  in_progress: "التحقق قيد التنفيذ",
  awaiting_result: "في انتظار النتيجة",
  verified: "تم التحقق بنجاح",
  failed: "تعذر التحقق",
  retry_required: "مطلوب إعادة المحاولة",
} as const;

export default function Profile() {
  const [, setLocation] = useLocation();
  const { user, loading, isAuthenticated, logout } = useAuth();
  const kyc = trpc.verification.kyc.me.useQuery(undefined, {
    enabled: isAuthenticated,
    retry: false,
    refetchOnWindowFocus: false,
  });
  const kycState = getKycDisplayState(kyc.data);

  if (loading || kyc.isLoading) {
    return <main className="flex min-h-screen items-center justify-center bg-[#f5f8fa] text-[#0f2a44]">جارٍ تحميل ملفك الشخصي…</main>;
  }

  if (!isAuthenticated || !user) {
    return (
      <main lang="ar" dir="rtl" className="flex min-h-screen items-center justify-center bg-[#f5f8fa] px-4 text-[#0f2a44]">
        <section className="w-full max-w-lg rounded-[2rem] border border-slate-200 bg-white p-8 text-center shadow-xl">
          <LockKeyhole className="mx-auto h-10 w-10 text-teal-700" aria-hidden="true" />
          <h1 className="mt-4 text-2xl font-black">سجّل الدخول لفتح ملفك الشخصي</h1>
          <button type="button" onClick={() => setLocation("/kyc")} className="mt-6 rounded-xl bg-[#0f2a44] px-5 py-3 font-bold text-white">تسجيل الدخول</button>
        </section>
      </main>
    );
  }

  const verified = kycState === "verified";
  return (
    <main lang="ar" dir="rtl" className="min-h-screen bg-[#f5f8fa] text-[#132b43]">
      <header className="border-b border-slate-200 bg-white/90">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-4 sm:px-7">
          <button type="button" onClick={() => setLocation("/kyc")} className="flex items-center gap-3 rounded-xl text-right">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0f2a44] text-sm font-black text-white">CI</span>
            <span><span className="block font-black tracking-wide text-[#0f2a44]">COME IN IT</span><span className="block text-[10px] font-semibold tracking-wider text-teal-700">My Profile</span></span>
          </button>
          <button type="button" onClick={async () => { await logout(); setLocation("/"); }} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600"><LogOut className="h-4 w-4" aria-hidden="true" />تسجيل الخروج</button>
        </div>
      </header>
      <section className="mx-auto max-w-4xl px-4 py-10 sm:px-7">
        <div className="rounded-[2rem] border border-slate-200 bg-white p-7 shadow-sm sm:p-10">
          <p className="text-sm font-bold text-teal-700">صفحتي الشخصية / My Profile</p>
          <h1 className="mt-2 text-3xl font-black text-[#0f2a44]">مرحبًا{user.name ? `، ${user.name}` : " بك"}</h1>
          <p className="mt-3 text-sm leading-7 text-slate-600">هذا الملف منفصل عن الكيانات التجارية، ولا يمنح صلاحيات تجارية تلقائيًا.</p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5"><p className="text-xs font-semibold text-slate-500">البريد الإلكتروني</p><p className="mt-2 break-words font-bold text-slate-800" dir="ltr">{user.email || "غير متاح"}</p></div>
            <div className={`rounded-2xl border p-5 ${verified ? "border-emerald-200 bg-emerald-50" : "border-amber-200 bg-amber-50"}`}><p className="text-xs font-semibold text-slate-600">حالة KYC</p><p className="mt-2 flex items-center gap-2 font-bold">{verified ? <CheckCircle2 className="h-5 w-5 text-emerald-700" aria-hidden="true" /> : <ShieldAlert className="h-5 w-5 text-amber-700" aria-hidden="true" />}{statusCopy[kycState]}</p></div>
          </div>
          {!verified && <button type="button" onClick={() => setLocation("/kyc")} className="mt-7 inline-flex items-center gap-2 rounded-xl bg-teal-700 px-5 py-3 font-bold text-white">متابعة التحقق من الهوية <ArrowLeft className="h-4 w-4" aria-hidden="true" /></button>}
        </div>
      </section>
    </main>
  );
}
