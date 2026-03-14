"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { exchangeDiscordCode } from "@/lib/api";
import { useAuth } from "@/components/providers/auth-provider";

function AuthCallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setSession } = useAuth();
  const [status, setStatus] = useState("جاري إكمال تسجيل الدخول...");

  useEffect(() => {
    const code = searchParams.get("code");

    if (!code) {
      setStatus("رمز OAuth غير موجود.");
      return;
    }

    exchangeDiscordCode(code)
      .then((session) => {
        setSession(session);
        setStatus("تم تسجيل الدخول بنجاح، يتم الآن تحويلك...");
        setTimeout(() => {
          router.replace("/dashboard");
        }, 700);
      })
      .catch((error) => {
        setStatus(error instanceof Error ? error.message : "تعذر إكمال تسجيل الدخول.");
      });
  }, [router, searchParams, setSession]);

  return (
    <div className="glass-panel w-full max-w-xl rounded-[32px] p-8 text-center shadow-glow">
      <h1 className="mb-4 font-[var(--font-changa)] text-3xl text-white">Discord OAuth2</h1>
      <p className="text-slate-300">{status}</p>
    </div>
  );
}

export default function AuthCallbackPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <Suspense
        fallback={
          <div className="glass-panel w-full max-w-xl rounded-[32px] p-8 text-center shadow-glow">
            <p className="text-slate-300">جاري تجهيز صفحة تسجيل الدخول...</p>
          </div>
        }
      >
        <AuthCallbackContent />
      </Suspense>
    </main>
  );
}
