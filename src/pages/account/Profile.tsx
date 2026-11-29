import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Camera, Loader2, Mail } from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useUpdateUser } from "@/api/users";
import { useAuth } from "@/hooks/useAuth";
import { errorMessage } from "@/lib/api";
import { initials } from "@/lib/format";

// mirrors Backend updateUserSchema (name, phone, address)
const profileSchema = z.object({
  name: z.string().trim().min(2, "Name is too short").max(50, "Name is too long"),
  phone: z.string().trim().regex(/^(\+8801\d{9}|01\d{9})$/, "Use 01XXXXXXXXX or +8801XXXXXXXXX").or(z.literal("")),
  address: z.string().trim().max(150, "Keep it under 150 characters"),
});

type ProfileValues = z.infer<typeof profileSchema>;

const MAX_AVATAR_MB = 2;

export default function Profile() {
  const { user } = useAuth();
  const update = useUpdateUser();
  const fileRef = useRef<HTMLInputElement>(null);
  const [avatar, setAvatar] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const form = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: user?.name ?? "", phone: user?.phone ?? "", address: user?.address ?? "" },
  });

  // free the object URL used for the avatar preview
  useEffect(() => () => (preview ? URL.revokeObjectURL(preview) : undefined), [preview]);

  if (!user) return null;

  const pickAvatar = (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) return toast.error("Please choose an image file");
    if (file.size > MAX_AVATAR_MB * 1024 * 1024) return toast.error(`Image must be under ${MAX_AVATAR_MB} MB`);
    setAvatar(file);
    setPreview(URL.createObjectURL(file));
  };

  const submit = form.handleSubmit(async (values) => {
    // only send what changed; empty phone/address are left as they were
    const data: Record<string, string> = {};
    if (values.name !== user.name) data.name = values.name;
    if (values.phone && values.phone !== user.phone) data.phone = values.phone;
    if (values.address && values.address !== user.address) data.address = values.address;
    if (!Object.keys(data).length && !avatar) return toast.info("Nothing to save");
    try {
      await update.mutateAsync({ id: user._id, data, avatar });
      toast.success("Profile saved");
      setAvatar(null);
      setPreview(null);
      form.reset(values);
    } catch (e) {
      toast.error("Couldn't save your profile", { description: errorMessage(e) });
    }
  });

  return (
    <Card className="rounded-2xl shadow-none">
      <CardHeader>
        <CardTitle>Profile</CardTitle>
        <CardDescription>Your name, phone and address are used on tour vouchers and payment receipts.</CardDescription>
      </CardHeader>
      <Form {...form}>
        <form onSubmit={submit}>
          <CardContent className="space-y-6">
            <div className="flex items-center gap-4">
              <div className="relative">
                <Avatar className="size-20">
                  <AvatarImage src={preview ?? user.picture} alt="" />
                  <AvatarFallback className="text-xl">{initials(user.name)}</AvatarFallback>
                </Avatar>
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="absolute -right-1 -bottom-1 flex size-8 items-center justify-center rounded-full border-2 border-card bg-primary text-primary-foreground shadow"
                  aria-label="Change photo"
                >
                  <Camera className="size-4" />
                </button>
                <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => pickAvatar(e.target.files?.[0])} />
              </div>
              <div className="text-sm">
                <div className="font-medium">{avatar ? "New photo selected" : "Profile photo"}</div>
                <div className="text-muted-foreground">JPG or PNG, up to {MAX_AVATAR_MB} MB. Saved when you click “Save changes”.</div>
              </div>
            </div>

            <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
              <FormField control={form.control} name="name" render={({ field }) => (
                <FormItem>
                  <FormLabel>Full name</FormLabel>
                  <FormControl><Input autoComplete="name" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormItem>
                <FormLabel>Email</FormLabel>
                <div className="flex h-9 min-w-0 items-center gap-2 rounded-md border bg-muted/50 px-3 text-sm text-muted-foreground">
                  <Mail className="size-4 shrink-0" /> <span className="min-w-0 truncate">{user.email}</span>
                </div>
              </FormItem>
              <FormField control={form.control} name="phone" render={({ field }) => (
                <FormItem>
                  <FormLabel>Phone</FormLabel>
                  <FormControl><Input type="tel" autoComplete="tel" placeholder="01XXXXXXXXX" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="address" render={({ field }) => (
                <FormItem className="sm:col-span-2">
                  <FormLabel>Address</FormLabel>
                  <FormControl><Textarea rows={2} className="resize-none" autoComplete="street-address" placeholder="House, road, area, city" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </div>
          </CardContent>
          <CardFooter className="mt-6 justify-end border-t">
            <Button type="submit" disabled={update.isPending || (!form.formState.isDirty && !avatar)}>
              {update.isPending && <Loader2 className="animate-spin" />} Save changes
            </Button>
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}
