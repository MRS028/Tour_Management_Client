import { FileDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { API_URL } from "@/lib/api";

/**
 * Downloads the PDF invoice (GET /payment/invoice/:bookingId).
 * A plain link works because the session cookie is sent on top-level navigation.
 */
export function InvoiceButton({ bookingId, size = "sm", variant = "outline", label = "Invoice" }: {
  bookingId: string;
  size?: "sm" | "default";
  variant?: "outline" | "ghost" | "default";
  label?: string;
}) {
  return (
    <Button asChild size={size} variant={variant}>
      <a href={`${API_URL}/payment/invoice/${bookingId}`} download>
        <FileDown /> {label}
      </a>
    </Button>
  );
}
