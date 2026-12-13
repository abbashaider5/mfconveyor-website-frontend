import type { Metadata } from "next";
import ComingSoon from "@/components/ComingSoon";
import { safeNext } from "@/lib/safe-next";
import "./coming-soon.css";

export const metadata: Metadata = {
  title: "Coming soon · MFCONVEYOR",
  description:
    "The new Material Flow Conveyor and Automation website is on the way. Authorized team members can open the preview with an access code.",
  robots: { index: false, follow: false },
};

export default function ComingSoonPage({
  searchParams,
}: {
  searchParams: { next?: string | string[] };
}) {
  return <ComingSoon nextPath={safeNext(searchParams.next)} />;
}
