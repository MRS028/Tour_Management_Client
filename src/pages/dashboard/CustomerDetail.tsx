import { useState } from "react";
import { Link, useParams } from "react-router";
import { Ban, Calendar, Globe, Mail, Phone, UserCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { ProfileHero } from "@/components/dashboard/profile-hero";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { EmptyState } from "@/components/dashboard/empty-state";
import { Rating } from "@/components/dashboard/rating";
import { customers } from "@/data/people";
import { bookings } from "@/data/bookings";
import { formatCurrency, formatDate } from "@/lib/format";

export default function CustomerDetail() {
  const { id } = useParams();
  const customer = customers.find((c) => c.id === id);
  const [status, setStatus] = useState(customer?.status);
  const [note, setNote] = useState("");

  if (!customer || !status) {
    return (
      <EmptyState
        title="Customer not found"
        description="The profile you are looking for does not exist."
        action={
          <Button asChild variant="outline">
            <Link to="/admin/customers">Back to customers</Link>
          </Button>
        }
      />
    );
  }

  const history = bookings.filter((b) => b.customerId === customer.id);

  return (
    <>
      <ProfileHero
        backTo="/admin/customers"
        backLabel="All customers"
        name={customer.name}
        avatar={customer.avatar}
        subtitle={`${customer.id} · Customer since ${formatDate(customer.joined)}`}
        badges={
          <>
            <StatusBadge status={status} />
            <StatusBadge status={customer.tier} tone={customer.tier === "Standard" ? "neutral" : "primary"} dot={false} />
          </>
        }
        actions={
          <>
            <Button variant="outline" onClick={() => toast.success("Email drafted", { description: customer.email })}>
              <Mail /> Email
            </Button>
            {status === "Blocked" ? (
              <Button
                onClick={() => {
                  setStatus("Active");
                  toast.success("Customer reactivated");
                }}
              >
                <UserCheck /> Reactivate
              </Button>
            ) : (
              <Button
                variant="destructive"
                onClick={() => {
                  setStatus("Blocked");
                  toast.error("Customer blocked");
                }}
              >
                <Ban /> Block
              </Button>
            )}
          </>
        }
        stats={[
          { label: "Total bookings", value: customer.bookings },
          { label: "Total spent", value: formatCurrency(customer.totalSpent) },
          { label: "Avg. booking", value: formatCurrency(customer.totalSpent / customer.bookings) },
          { label: "Rating given", value: <Rating value={customer.rating} /> },
        ]}
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6">
          <Card className="rounded-2xl shadow-none">
            <CardHeader>
              <CardTitle>Contact information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              {[
                { icon: Mail, value: customer.email },
                { icon: Phone, value: customer.phone },
                { icon: Globe, value: customer.country },
                { icon: Calendar, value: `Joined ${formatDate(customer.joined)}` },
              ].map((row) => (
                <div key={row.value} className="flex items-center gap-3">
                  <span className="flex size-8 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                    <row.icon className="size-4" />
                  </span>
                  <span className="truncate">{row.value}</span>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="rounded-2xl shadow-none">
            <CardHeader>
              <CardTitle>Internal note</CardTitle>
              <CardDescription>Only visible to your team.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Prefers window seats, vegetarian meals…" className="resize-none" />
              <Button
                size="sm"
                disabled={!note.trim()}
                onClick={() => {
                  toast.success("Note saved");
                  setNote("");
                }}
              >
                Save note
              </Button>
            </CardContent>
          </Card>
        </div>

        <Card className="gap-4 rounded-2xl shadow-none lg:col-span-2">
          <CardHeader>
            <CardTitle>Booking history</CardTitle>
            <CardDescription>{history.length} bookings in the current data set</CardDescription>
          </CardHeader>
          <CardContent className="px-0">
            {history.length === 0 ? (
              <p className="px-6 py-10 text-center text-sm text-muted-foreground">No bookings yet.</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="pl-6">Booking</TableHead>
                    <TableHead>Tour</TableHead>
                    <TableHead>Travel date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="pr-6 text-right">Amount</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {history.map((b) => (
                    <TableRow key={b.id}>
                      <TableCell className="pl-6 font-mono text-xs">{b.id}</TableCell>
                      <TableCell className="max-w-56 truncate font-medium">{b.tour}</TableCell>
                      <TableCell className="whitespace-nowrap text-muted-foreground">{formatDate(b.travelDate)}</TableCell>
                      <TableCell>
                        <StatusBadge status={b.status} />
                      </TableCell>
                      <TableCell className="tabular pr-6 text-right font-medium">{formatCurrency(b.amount)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
