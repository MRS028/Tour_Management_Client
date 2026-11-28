import { Link } from "react-router";
import { ArrowRight } from "lucide-react";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { bookings } from "@/data/bookings";
import { formatCurrency, formatShortDate, initials } from "@/lib/format";

export function RecentBookings() {
  const rows = bookings.slice(0, 6);

  return (
    <Card className="gap-4 rounded-2xl shadow-none">
      <CardHeader>
        <CardTitle>Recent Bookings</CardTitle>
        <CardDescription>Latest reservations across all tours</CardDescription>
        <CardAction>
          <Button variant="ghost" size="sm" asChild>
            <Link to="/admin/bookings">
              View all <ArrowRight />
            </Link>
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="px-0">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="pl-6">Customer</TableHead>
              <TableHead className="hidden md:table-cell">Tour</TableHead>
              <TableHead className="hidden sm:table-cell">Travel date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="pr-6 text-right">Amount</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((b) => (
              <TableRow key={b.id}>
                <TableCell className="pl-6">
                  <div className="flex items-center gap-3">
                    <Avatar className="size-8">
                      <AvatarImage src={b.customerAvatar} alt={b.customer} />
                      <AvatarFallback>{initials(b.customer)}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <div className="truncate font-medium">{b.customer}</div>
                      <div className="text-xs text-muted-foreground">{b.id}</div>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="hidden max-w-52 truncate md:table-cell">{b.tour}</TableCell>
                <TableCell className="hidden text-muted-foreground sm:table-cell">{formatShortDate(b.travelDate)}</TableCell>
                <TableCell>
                  <StatusBadge status={b.status} />
                </TableCell>
                <TableCell className="tabular pr-6 text-right font-medium">{formatCurrency(b.amount)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
