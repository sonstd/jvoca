import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { signIn } from "@/auth";
import { WordCard } from "@/components/word-card";

export const metadata: Metadata = { title: "로그인" };

async function signInWithGoogle() {
  "use server";
  if (!process.env.AUTH_GOOGLE_ID || !process.env.AUTH_GOOGLE_SECRET) {
    redirect("/login?error=Setup");
  }
  await signIn("google", { redirectTo: "/study/n5" });
}

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-10 px-6 py-12">
      <WordCard
        word={{
          id: "login",
          word: "単語帳",
          pron: "たんごちょう",
          meaning: "단어장",
        }}
        showDetails
      />
      <div>
        <h1 className="text-2xl font-bold">JLPT 단어장</h1>
        <p className="mt-2 text-muted">
          N5부터 N3까지, 단어를 외우고 테스트하세요. 진행 상황은 구글 계정에
          저장됩니다.
        </p>
        <form action={signInWithGoogle} className="mt-6">
          <button className="btn w-full gap-3">
            <GoogleLogo />
            Google 계정으로 로그인
          </button>
        </form>
        <Suspense>
          {searchParams.then(({ error }) =>
            error ? <LoginError code={String(error)} /> : null,
          )}
        </Suspense>
      </div>
    </main>
  );
}

function LoginError({ code }: { code: string }) {
  return (
    <p role="alert" className="mt-4 rounded-lg bg-shu-soft px-4 py-3 text-sm text-shu">
      {code === "Setup" || code === "Configuration"
        ? "구글 로그인 설정이 올바르지 않습니다. README의 안내에 따라 .env.local을 확인해 주세요."
        : "로그인하지 못했습니다. 다시 시도해 주세요."}
    </p>
  );
}

function GoogleLogo() {
  return (
    <svg viewBox="0 0 48 48" className="size-5" aria-hidden>
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}
