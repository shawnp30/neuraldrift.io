import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Drift Stash",
  robots: { index: false, follow: false },
};

export default function StashLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
