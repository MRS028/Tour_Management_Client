import { useEffect, useState } from "react";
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
import { ImagePicker } from "@/components/dashboard/image-picker";
import { useSaveDivision } from "@/api/divisions";
import { errorMessage } from "@/lib/api";
import type { Division } from "@/types/api";

// mirrors Backend createDivisionSchema
const schema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(255),
  description: z.string().trim().max(500, "Keep it under 500 characters").optional(),
});

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  division?: Division;
}

/** Create / edit a division (POST /division/create, PATCH /division/:id) with a thumbnail upload. */
export function DestinationFormDialog({ open, onOpenChange, division }: Props) {
  const save = useSaveDivision();
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState("");
  const form = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema), defaultValues: { name: "", description: "" } });

  useEffect(() => {
    if (!open) return;
    setFile(null);
    setFileError("");
    form.reset({ name: division?.name ?? "", description: division?.description ?? "" });
  }, [open, division, form]);

  const submit = form.handleSubmit(async (values) => {
    if (!division && !file) {
      setFileError("Upload a cover image");
      return;
    }
    try {
      await save.mutateAsync({ id: division?._id, data: { name: values.name, description: values.description || undefined }, file });
      toast.success(division ? "Division updated" : "Division added", { description: values.name });
      onOpenChange(false);
    } catch (e) {
      toast.error("Couldn't save the division", { description: errorMessage(e) });
    }
  });

  return (
    <Dialog open={open} onOpenChange={(o) => !save.isPending && onOpenChange(o)}>
      <DialogContent className="rounded-2xl sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{division ? "Edit division" : "Add division"}</DialogTitle>
          <DialogDescription>Divisions group your tours on the website and in filters.</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form id="division-form" onSubmit={submit} className="space-y-4" noValidate>
            <FormField control={form.control} name="name" render={({ field }) => (
              <FormItem>
                <FormLabel>Name</FormLabel>
                <FormControl><Input placeholder="Sylhet" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <FormField control={form.control} name="description" render={({ field }) => (
              <FormItem>
                <FormLabel>Short description</FormLabel>
                <FormControl><Textarea rows={3} className="resize-none" placeholder="Rolling tea gardens, swamp forests and crystal-clear rivers…" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <div className="space-y-2">
              <span className="text-sm font-medium">Cover image</span>
              <ImagePicker
                existing={division && !file ? [division.thumbnail] : []}
                files={file ? [file] : []}
                onFilesChange={(f) => (setFile(f[0] ?? null), setFileError(""))}
                multiple={false}
                invalid={!!fileError}
              />
              {fileError ? <p className="text-sm text-destructive">{fileError}</p> : <p className="text-xs text-muted-foreground">{division ? "Upload a new image to replace the current one." : "Landscape photos look best."}</p>}
            </div>
          </form>
        </Form>
        <DialogFooter>
          <Button variant="outline" disabled={save.isPending} onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button type="submit" form="division-form" disabled={save.isPending}>
            {save.isPending && <Loader2 className="animate-spin" />} {division ? "Save changes" : "Add division"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
