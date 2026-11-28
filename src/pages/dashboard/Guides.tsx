import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageHeader } from "@/components/dashboard/page-header";
import { SearchInput } from "@/components/dashboard/search-input";
import { EmptyState } from "@/components/dashboard/empty-state";
import { GuideCard } from "@/components/dashboard/guides/guide-card";
import { GuideFormDialog, type GuideFormValues } from "@/components/dashboard/guides/guide-form-dialog";
import { guides as initialGuides, type Guide } from "@/data/people";

const STATUS_TABS = ["All", "Available", "On Tour", "On Leave"] as const;

export default function Guides() {
  const [items, setItems] = useState(initialGuides);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<string>("All");
  const [language, setLanguage] = useState("all");
  const [formOpen, setFormOpen] = useState(false);

  const languages = useMemo(() => Array.from(new Set(items.flatMap((g) => g.languages))).sort(), [items]);

  const filtered = items
    .filter((g) => status === "All" || g.status === status)
    .filter((g) => language === "all" || g.languages.includes(language))
    .filter((g) => {
      const q = query.trim().toLowerCase();
      return !q || `${g.name} ${g.specialty} ${g.region}`.toLowerCase().includes(q);
    });

  const handleSubmit = (v: GuideFormValues) => {
    const guide: Guide = {
      ...v,
      id: `GD-${500 + items.length + 1}`,
      avatar: "",
      languages: v.languages.split(",").map((l) => l.trim()).filter(Boolean),
      toursLed: 0,
      rating: 0,
      status: "Available",
    };
    setItems((prev) => [guide, ...prev]);
    setFormOpen(false);
    toast.success("Guide added", { description: `${v.name} has been invited.` });
  };

  return (
    <>
      <PageHeader
        title="Tour Guides"
        description={`${items.filter((g) => g.status === "Available").length} of ${items.length} guides available for new departures.`}
        actions={
          <Button onClick={() => setFormOpen(true)}>
            <Plus /> Add guide
          </Button>
        }
      />

      <div className="mb-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <Tabs value={status} onValueChange={setStatus}>
          <TabsList>
            {STATUS_TABS.map((s) => (
              <TabsTrigger key={s} value={s} className="px-3">
                {s}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        <div className="flex flex-col gap-2 sm:flex-row">
          <SearchInput value={query} onChange={setQuery} placeholder="Search name, specialty or region" />
          <Select value={language} onValueChange={setLanguage}>
            <SelectTrigger className="w-full bg-card sm:w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All languages</SelectItem>
              {languages.map((l) => (
                <SelectItem key={l} value={l}>
                  {l}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState title="No guides found" />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {filtered.map((g) => (
            <div key={g.id} className="relative">
              <GuideCard guide={g} />
            </div>
          ))}
        </div>
      )}

      <GuideFormDialog open={formOpen} onOpenChange={setFormOpen} onSubmit={handleSubmit} />
    </>
  );
}
