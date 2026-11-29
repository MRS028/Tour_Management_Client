import { Check, CreditCard, Download } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatusBadge } from "@/components/dashboard/status-badge";

const usage = [
  { label: "Active tours", used: 42, limit: 50 },
  { label: "Team members", used: 8, limit: 10 },
  { label: "Monthly bookings", used: 1486, limit: 2500 },
];

const invoices = [
  { id: "INV-2026-011", date: "Nov 1, 2026", amount: "$249.00" },
  { id: "INV-2026-010", date: "Oct 1, 2026", amount: "$249.00" },
  { id: "INV-2026-009", date: "Sep 1, 2026", amount: "$249.00" },
];

export function BillingSettings() {
  return (
    <div className="space-y-6">
      <Card className="rounded-2xl shadow-none">
        <CardHeader>
          <div className="flex flex-wrap items-center gap-2">
            <CardTitle>Business plan</CardTitle>
            <Badge className="rounded-full">Current</Badge>
          </div>
          <CardDescription>$249 per month · renews on December 1, 2026</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6 md:grid-cols-2">
          <ul className="space-y-2 text-sm">
            {["Up to 50 active tours", "10 team seats", "Advanced reports & exports", "Priority support"].map((f) => (
              <li key={f} className="flex items-center gap-2">
                <Check className="size-4 text-success" /> {f}
              </li>
            ))}
          </ul>
          <div className="space-y-4">
            {usage.map((u) => (
              <div key={u.label} className="space-y-1.5">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{u.label}</span>
                  <span className="tabular font-medium">
                    {u.used.toLocaleString()} / {u.limit.toLocaleString()}
                  </span>
                </div>
                <Progress value={(u.used / u.limit) * 100} className="h-2" />
              </div>
            ))}
          </div>
        </CardContent>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t px-6 pt-4">
          <div className="flex items-center gap-2 text-sm">
            <CreditCard className="size-4 text-muted-foreground" /> Visa ending 4242 · expires 08/28
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => toast.info("Opening secure billing portal…")}>
              Update card
            </Button>
            <Button size="sm" onClick={() => toast.success("Upgrade request sent", { description: "Our team will contact you about Enterprise." })}>
              Upgrade plan
            </Button>
          </div>
        </div>
      </Card>

      <Card className="gap-4 rounded-2xl shadow-none">
        <CardHeader>
          <CardTitle>Invoices</CardTitle>
        </CardHeader>
        <CardContent className="px-0">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="pl-6">Invoice</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="pr-6" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {invoices.map((inv) => (
                <TableRow key={inv.id}>
                  <TableCell className="pl-6 font-mono text-xs">{inv.id}</TableCell>
                  <TableCell className="text-muted-foreground">{inv.date}</TableCell>
                  <TableCell className="tabular font-medium">{inv.amount}</TableCell>
                  <TableCell>
                    <StatusBadge status="Paid" />
                  </TableCell>
                  <TableCell className="pr-6 text-right">
                    <Button variant="ghost" size="icon-sm" aria-label={`Download ${inv.id}`} onClick={() => toast.success("Invoice downloaded", { description: `${inv.id}.pdf` })}>
                      <Download />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
