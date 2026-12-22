import Link from "next/link";
import { PageBand } from "@/components/page-band";
import { PageHeading, StagePanel } from "@/components/stage-panel";

export default function NotFound() {
  return (
    <PageBand className="seniors-stage">
      <StagePanel>
        <PageHeading kicker="404" title="Page not found">
          This page could not be found.
        </PageHeading>
        <Link href="/" className="mt-6 inline-flex h-12 items-center justify-center rounded-full bg-white px-6 text-sm font-semibold text-[#1a1204]">
          Back to the league
        </Link>
      </StagePanel>
    </PageBand>
  );
}
