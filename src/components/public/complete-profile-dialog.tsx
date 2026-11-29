import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useUpdateUser } from "@/api/users";
import { useAuth } from "@/hooks/useAuth";
import { errorMessage } from "@/lib/api";

// same rules as the backend's updateUserSchema
const schema = z.object({
  phone: z.string().trim().regex(/^(\+8801\d{9}|01\d{9})$/, "Use 01XXXXXXXXX or +8801XXXXXXXXX"),
  address: z.string().trim().min(5, "Enter your address").max(150),
});

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDone: () => void;
}

/** The backend needs phone + address before a booking; ask for them inline. */
export function CompleteProfileDialog({ open, onOpenChange, onDone }: Props) {
  const { user } = useAuth();
  const update = useUpdateUser();
  const form = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema), defaultValues: { phone: "", address: "" } });

  useEffect(() => {
    if (open) form.reset({ phone: user?.phone ?? "", address: user?.address ?? "" });
  }, [open, user, form]);

  const submit = form.handleSubmit(async (values) => {
    if (!user) return;
    try {
      await update.mutateAsync({ id: user._id, data: values });
      toast.success("Profile updated");
      onDone();
    } catch (e) {
      toast.error(errorMessage(e));
    }
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-2xl sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add your contact details</DialogTitle>
          <DialogDescription>We need a phone number and address for your tour voucher and the payment receipt.</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form id="complete-profile" onSubmit={submit} className="space-y-4">
            <FormField control={form.control} name="phone" render={({ field }) => (
              <FormItem>
                <FormLabel>Phone</FormLabel>
                <FormControl><Input type="tel" autoComplete="tel" placeholder="01XXXXXXXXX" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <FormField control={form.control} name="address" render={({ field }) => (
              <FormItem>
                <FormLabel>Address</FormLabel>
                <FormControl><Textarea rows={2} className="resize-none" autoComplete="street-address" placeholder="House, road, area, city" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
          </form>
        </Form>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button type="submit" form="complete-profile" disabled={update.isPending}>
            {update.isPending && <Loader2 className="animate-spin" />} Save & continue
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
