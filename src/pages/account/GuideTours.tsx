import { Link } from "react-router";
import { CalendarDays, Compass, Mail, MapPin, Phone, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/dashboard/empty-state";
import { BookingStatusBadge } from "@/components/dashboard/booking-status";
import { QueryError } from "@/components/public/query-state";
import { RequireAuth } from "@/components/auth/require-auth";
import { useMyGuideTours } from "@/api/tours";
import { formatDate } from "@/lib/format";
import { tourImage } from "@/lib/tour";
import { CoTravelerList } from "@/components/co-traveler-list";

/** Guide view: the tours I lead and who's coming (confirmed + completed bookings). */
export default function GuideTours() {
  return (
    <RequireAuth roles={["GUIDE"]}>
      <GuideToursList />
    </RequireAuth>
  );
}

function GuideToursList() {
  const { data, isLoading, isError, error, refetch } = useMyGuideTours();
  const now = Date.now();

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-xl font-semibold tracking-tight">My tours</h2>
        <p className="text-sm text-muted-foreground">Tours you're guiding and the travelers who've paid.</p>
      </div>

      {isError ? (
        <QueryError error={error} onRetry={() => refetch()} />
      ) : isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-48 rounded-2xl" />
          <Skeleton className="h-48 rounded-2xl" />
        </div>
      ) : !data?.length ? (
        <EmptyState icon={Compass} title="No tours assigned yet" description="When an admin assigns you to a tour, it shows up here with the traveler list." />
      ) : (
        <div className="space-y-5">
          {data.map((t) => {
            const past = t.endDate ? new Date(t.endDate).getTime() < now : false;
            return (
              <article key={t._id} className="overflow-hidden rounded-2xl border bg-card">
                <div className="flex flex-col gap-4 p-4 sm:flex-row">
                  <img src={tourImage(t)} alt="" className="h-28 w-full rounded-xl object-cover sm:w-40" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <Link to={`/tours/${t.slug}`} className="font-semibold hover:text-primary">{t.title}</Link>
                      <Badge variant={past ? "outline" : "secondary"} className="rounded-full">{past ? "Finished" : "Upcoming"}</Badge>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                      {t.startDate && (
                        <span className="flex items-center gap-1">
                          <CalendarDays className="size-3.5" /> {formatDate(t.startDate)}
                          {t.endDate && ` → ${formatDate(t.endDate)}`}
                        </span>
                      )}
                      {t.departureLocation && (
                        <span className="flex items-center gap-1"><MapPin className="size-3.5" /> Departs {t.departureLocation}</span>
                      )}
                      <span className="flex items-center gap-1">
                        <Users className="size-3.5" /> {t.travelers} traveler{t.travelers === 1 ? "" : "s"}
                        {t.maxGuest ? ` of ${t.maxGuest}` : ""}
                      </span>
                    </div>
                  </div>
                </div>

                {t.roster.length > 0 ? (
                  <div className="overflow-x-auto border-t">
                    <table className="w-full text-sm">
                      <thead className="bg-muted/50 text-left text-xs text-muted-foreground">
                        <tr>
                          <th className="px-4 py-2 font-medium">Lead traveler</th>
                          <th className="px-4 py-2 font-medium">Contact</th>
                          <th className="px-4 py-2 text-right font-medium">Group</th>
                          <th className="px-4 py-2 font-medium">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {t.roster.map((r) => (
                          <tr key={r.bookingId}>
                            <td className="px-4 py-2.5 align-top">
                              <div className="font-medium">{r.user?.name ?? "Deleted user"}</div>
                              <CoTravelerList travelers={r.coTravelers} showContact className="mt-1 border-l-2 pl-2 text-xs" />
                            </td>
                            <td className="px-4 py-2.5 align-top text-muted-foreground">
                              <div className="flex flex-col gap-0.5">
                                {r.user?.phone && (
                                  <a href={`tel:${r.user.phone}`} className="flex items-center gap-1 hover:text-primary"><Phone className="size-3" /> {r.user.phone}</a>
                                )}
                                {r.user?.email && (
                                  <a href={`mailto:${r.user.email}`} className="flex items-center gap-1 hover:text-primary"><Mail className="size-3" /> {r.user.email}</a>
                                )}
                              </div>
                            </td>
                            <td className="tabular px-4 py-2.5 text-right">{r.guestCount}</td>
                            <td className="px-4 py-2.5"><BookingStatusBadge status={r.status} /></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="border-t px-4 py-3 text-sm text-muted-foreground">No paid bookings yet.</p>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
