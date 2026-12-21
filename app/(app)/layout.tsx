import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { auth, signOut } from "@/auth";
import { ActiveNav, Nav } from "@/components/nav";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <header className="border-b border-line bg-card">
        <div className="mx-auto flex w-full max-w-4xl flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 py-2">
          <Link href="/study/n5" className="py-2 font-bold whitespace-nowrap">
            JLPT 단어장
          </Link>
          <div className="order-last -mx-1 w-full sm:order-none sm:mx-0 sm:w-auto sm:flex-1">
            <Suspense fallback={<Nav />}>
              <ActiveNav />
            </Suspense>
          </div>
          <div className="flex items-center gap-3 text-sm text-muted">
            <Suspense>
              <UserName />
            </Suspense>
            <form
              action={async () => {
                "use server";
                await signOut({ redirectTo: "/login" });
              }}
            >
              <button className="py-2 underline-offset-4 hover:text-ink hover:underline">
                로그아웃
              </button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8">
        {children}
      </main>
    </>
  );
}

async function UserName() {
  // Auth.js checks the session against the current time.
  await connection();
  const session = await auth();
  return <span className="max-w-40 truncate">{session?.user?.name}</span>;
}
