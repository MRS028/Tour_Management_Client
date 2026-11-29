import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import type { Review } from "@/types/api";

const replySchema = z.object({
  reply: z.string().trim().min(10, "Write at least 10 characters").max(1000, "Keep replies under 1000 characters"),
});

interface ReplyDialogProps {
  review: Review | null;
  onOpenChange: (open: boolean) => void;
  onSubmit: (review: Review, reply: string) => Promise<void>;
}

const tourTitle = (r: Review | null) => (r && typeof r.tour === "object" ? r.tour.title : "");

export function ReplyDialog({ review, onOpenChange, onSubmit }: ReplyDialogProps) {
  const form = useForm<z.infer<typeof replySchema>>({ resolver: zodResolver(replySchema), defaultValues: { reply: "" } });
  const length = form.watch("reply")?.length ?? 0;

  useEffect(() => {
    if (review) form.reset({ reply: review.reply?.message ?? "" });
  }, [review, form]);

  return (
    <Dialog open={!!review} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-2xl sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Reply to {review?.user?.name ?? "traveler"}</DialogTitle>
          <DialogDescription className="line-clamp-2">
            “{review?.comment}” — {tourTitle(review)}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form id="reply-form" onSubmit={form.handleSubmit((v) => (review ? onSubmit(review, v.reply) : undefined))}>
            <FormField
              control={form.control}
              name="reply"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Public reply</FormLabel>
                  <FormControl>
                    <Textarea rows={5} className="resize-none" placeholder="Thank the traveler and address any feedback…" {...field} />
                  </FormControl>
                  <FormDescription className="flex justify-between">
                    <span>Shown under the review on the tour page. The traveler is notified.</span>
                    <span className="tabular">{length}/1000</span>
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </form>
        </Form>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="submit" form="reply-form" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting && <Loader2 className="animate-spin" />} Post reply
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
