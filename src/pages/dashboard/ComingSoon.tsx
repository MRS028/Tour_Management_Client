import { useLocation } from "react-router";
import { Construction } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { findNavItem } from "@/config/navigation";

/** Temporary page for sections that are not built yet. */
export default function ComingSoon() {
  const { pathname } = useLocation();
  const title = findNavItem(pathname)?.title ?? "Page";

  return (
    <>
      <PageHeader title={title} />
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed bg-card py-24 text-center">
        <Construction className="size-10 text-muted-foreground" />
        <p className="mt-4 font-medium">This section is on its way</p>
        <p className="text-sm text-muted-foreground">We are designing it right now.</p>
      </div>
    </>
  );
}
