import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import type { Review } from "@/data/reviews";

const replySchema = z.object({
  reply: z.string().trim().min(10, "Write at least 10 characters").max(400, "Keep replies under 400 characters"),
});

interface ReplyDialogProps {
  review: Review | null;
  onOpenChange: (open: boolean) => void;
  onSubmit: (review: Review, reply: string) => void;
}

export function ReplyDialog({ review, onOpenChange, onSubmit }: ReplyDialogProps) {
  const form = useForm<z.infer<typeof replySchema>>({ resolver: zodResolver(replySchema), defaultValues: { reply: "" } });
  const length = form.watch("reply")?.length ?? 0;

  useEffect(() => {
    if (review) form.reset({ reply: review.reply ?? "" });
  }, [review, form]);

  return (
    <Dialog open={!!review} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-2xl sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Reply to {review?.customer}</DialogTitle>
          <DialogDescription className="line-clamp-2">“{review?.title}” — {review?.tour}</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form id="reply-form" onSubmit={form.handleSubmit((v) => review && onSubmit(review, v.reply))}>
            <FormField
              control={form.control}
              name="reply"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Public reply</FormLabel>
                  <FormControl>
                    <Textarea rows={5} className="resize-none" placeholder="Thank the guest and address any feedback…" {...field} />
                  </FormControl>
                  <FormDescription className="flex justify-between">
                    <span>Shown under the review on your public site.</span>
                    <span className="tabular">{length}/400</span>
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
          <Button type="submit" form="reply-form">
            Post reply
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
