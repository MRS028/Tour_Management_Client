import { useEffect, useMemo, useRef } from "react";
import { ImagePlus, Undo2, X } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface ImagePickerProps {
  /** images already saved on the server */
  existing?: string[];
  /** existing images the user marked for removal */
  removed?: string[];
  onToggleRemove?: (url: string) => void;
  files: File[];
  onFilesChange: (files: File[]) => void;
  multiple?: boolean;
  maxSizeMb?: number;
  invalid?: boolean;
}

/** Upload previews + existing images with remove/undo, used for tours and divisions. */
export function ImagePicker({ existing = [], removed = [], onToggleRemove, files, onFilesChange, multiple = true, maxSizeMb = 5, invalid }: ImagePickerProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const previews = useMemo(() => files.map((f) => ({ file: f, url: URL.createObjectURL(f) })), [files]);
  useEffect(() => () => previews.forEach((p) => URL.revokeObjectURL(p.url)), [previews]);

  const add = (list: FileList | null) => {
    if (!list) return;
    const ok = [...list].filter((f) => {
      if (!f.type.startsWith("image/")) return toast.error(`${f.name} is not an image`), false;
      if (f.size > maxSizeMb * 1024 * 1024) return toast.error(`${f.name} is larger than ${maxSizeMb} MB`), false;
      return true;
    });
    onFilesChange(multiple ? [...files, ...ok] : ok.slice(0, 1));
  };

  return (
    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
      {existing.map((url) => {
        const isRemoved = removed.includes(url);
        return (
          <div key={url} className="relative aspect-square overflow-hidden rounded-lg border bg-muted">
            <img src={url} alt="" className={cn("size-full object-cover", isRemoved && "opacity-30 grayscale")} />
            {onToggleRemove && (
              <button
                type="button"
                onClick={() => onToggleRemove(url)}
                className="absolute top-1 right-1 flex size-6 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80"
                aria-label={isRemoved ? "Keep image" : "Remove image"}
              >
                {isRemoved ? <Undo2 className="size-3.5" /> : <X className="size-3.5" />}
              </button>
            )}
          </div>
        );
      })}
      {previews.map((p, i) => (
        <div key={p.url} className="relative aspect-square overflow-hidden rounded-lg border border-primary/40 bg-muted">
          <img src={p.url} alt="" className="size-full object-cover" />
          <span className="absolute bottom-1 left-1 rounded bg-primary px-1.5 text-[10px] font-medium text-primary-foreground">New</span>
          <button
            type="button"
            onClick={() => onFilesChange(files.filter((_, j) => j !== i))}
            className="absolute top-1 right-1 flex size-6 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80"
            aria-label="Remove new image"
          >
            <X className="size-3.5" />
          </button>
        </div>
      ))}
      {(multiple || files.length === 0) && (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className={cn(
            "flex aspect-square flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed text-xs text-muted-foreground transition-colors hover:border-primary/50 hover:text-primary",
            invalid && "border-destructive/60 text-destructive",
          )}
        >
          <ImagePlus className="size-5" />
          {multiple ? "Add images" : existing.length ? "Replace" : "Upload"}
        </button>
      )}
      <input ref={inputRef} type="file" accept="image/*" multiple={multiple} hidden onChange={(e) => (add(e.target.files), (e.target.value = ""))} />
    </div>
  );
}
