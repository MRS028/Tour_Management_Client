import { useEffect, useState } from "react";
import { Loader2, Star } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useCreateReview, useUpdateReview } from "@/api/reviews";
import { errorMessage } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { Review } from "@/types/api";

const LABELS = ["", "Poor", "Fair", "Good", "Great", "Excellent"];

export function StarInput({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  const [hover, setHover] = useState(0);
  const shown = hover || value;
  return (
    <div className="flex items-center gap-3">
      <div className="flex" role="radiogroup" aria-label="Rating" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={value === n}
            aria-label={`${n} star${n > 1 ? "s" : ""}`}
            onMouseEnter={() => setHover(n)}
            onClick={() => onChange(n)}
            className="rounded p-0.5 transition-transform hover:scale-110 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            <Star className={cn("size-7", n <= shown ? "fill-warning text-warning" : "text-muted-foreground/30")} />
          </button>
        ))}
      </div>
      <span className="text-sm font-medium text-muted-foreground">{LABELS[shown]}</span>
    </div>
  );
}

interface ReviewDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tourTitle: string;
  /** new review for this booking… */
  bookingId?: string;
  /** …or edit an existing one */
  review?: Review;
}

/** Write or edit a review for a finished trip. */
export function ReviewDialog({ open, onOpenChange, tourTitle, bookingId, review }: ReviewDialogProps) {
  const create = useCreateReview();
  const update = useUpdateReview();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    if (open) {
      setRating(review?.rating ?? 0);
      setComment(review?.comment ?? "");
      setTouched(false);
    }
  }, [open, review]);

  const tooShort = comment.trim().length < 10;
  const pending = create.isPending || update.isPending;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!rating || tooShort) return;
    try {
      if (review) await update.mutateAsync({ id: review._id, rating, comment: comment.trim() });
      else if (bookingId) await create.mutateAsync({ booking: bookingId, rating, comment: comment.trim() });
      toast.success(review ? "Review updated" : "Thanks for your review!");
      onOpenChange(false);
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-2xl sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{review ? "Edit your review" : "How was your trip?"}</DialogTitle>
          <DialogDescription>{tourTitle}</DialogDescription>
        </DialogHeader>
        <form id="review-form" onSubmit={submit} className="space-y-5">
          <div className="space-y-2">
            <Label>Your rating</Label>
            <StarInput value={rating} onChange={setRating} />
            {touched && !rating && <p className="text-sm text-destructive">Please pick a rating.</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="review-comment">Your review</Label>
            <Textarea
              id="review-comment"
              rows={5}
              maxLength={1500}
              className="resize-none"
              placeholder="What did you love? Anything future travelers should know?"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span className={cn(touched && tooShort && "text-destructive")}>At least 10 characters</span>
              <span className="tabular">{comment.length}/1500</span>
            </div>
          </div>
        </form>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="submit" form="review-form" disabled={pending}>
            {pending && <Loader2 className="animate-spin" />} {review ? "Save changes" : "Post review"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
