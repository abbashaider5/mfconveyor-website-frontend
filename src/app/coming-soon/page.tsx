import type { Metadata } from "next";
import ComingSoon from "@/components/ComingSoon";
import { safeNext } from "@/lib/safe-next";
import "./coming-soon.css";

export const metadata: Metadata = {
  title: "Coming soon · MFCONVEYOR",
  description: "The MFCONVEYOR website is being prepared.",
  robots: { index: false, follow: false },
};

export default function ComingSoonPage({
  searchParams,
}: {
  searchParams: { next?: string | string[] };
}) {
  return <ComingSoon nextPath={safeNext(searchParams.next)} />;
}
