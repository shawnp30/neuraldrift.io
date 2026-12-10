// app/optimizer/result/page.tsx
import { Suspense } from "react";
import ResultClient from "./ResultClient";

export default function ResultPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-transparent">
          <div className="animate-pulse text-sm text-zinc-500">
            Matching workflows to your hardware…
          </div>
        </div>
      }
    >
      <ResultClient />
    </Suspense>
  );
}
