import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { contactApi } from "@/api/contact";
import { getErrorMessage } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/shared/PageHeader";
import { FormField } from "@/components/shared/FormField";

const destination = z.string().trim().max(254).refine(v => z.string().email().safeParse(v).success || (/^(?:\+|00)?[0-9][0-9 ()-]{5,24}$/.test(v) && v.replace(/\D/g, "").length >= 7 && v.replace(/\D/g, "").length <= 15), "Enter a valid telephone number or email address");

const schema = z.object({
  headline: z.string().min(1),
  bodyText: z.string().min(1),
  cta1Label: z.string().min(1),
  cta1Email: destination,
  cta2Label: z.string().min(1),
  cta2Email: destination,
});
type FormData = z.infer<typeof schema>;

export function Contact() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ["contact"], queryFn: () => contactApi.get().then((r) => r.data.data) });

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FormData>({ resolver: zodResolver(schema) });
  useEffect(() => { if (data) reset(data); }, [data, reset]);

  const { mutateAsync } = useMutation({
    mutationFn: contactApi.update,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["contact"] }); toast.success("Contact section saved"); },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  if (isLoading) return <div className="space-y-4"><Skeleton className="h-8 w-48" /><Skeleton className="h-64 w-full" /></div>;

  return (
    <div>
      <PageHeader title="Contact / CTA Section" description="Compact contact strip below awards. Enter a telephone number or email address in each contact field." />
      <form onSubmit={handleSubmit((v) => mutateAsync(v))}>
        <Card><CardContent className="space-y-5 pt-6">
          <FormField label="Legacy headline (not displayed)" error={errors.headline?.message}>
            <Input {...register("headline")} placeholder="Let's build something extraordinary." />
          </FormField>
          <FormField label="Legacy body text (not displayed)" error={errors.bodyText?.message}>
            <Textarea {...register("bodyText")} rows={3} />
          </FormField>
          <Separator />
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Contact 1 Label" error={errors.cta1Label?.message}><Input {...register("cta1Label")} placeholder="Start your project" /></FormField>
            <FormField label="Contact 1 Phone / Email" error={errors.cta1Email?.message}><Input {...register("cta1Email")} type="text" placeholder="Phone number or email" /></FormField>
            <FormField label="Contact 2 Label" error={errors.cta2Label?.message}><Input {...register("cta2Label")} placeholder="Book a consultation" /></FormField>
            <FormField label="Contact 2 Phone / Email" error={errors.cta2Email?.message}><Input {...register("cta2Email")} type="text" placeholder="Phone number or email" /></FormField>
          </div>
        </CardContent></Card>
        <div className="mt-6 flex justify-end"><Button type="submit" disabled={isSubmitting}>{isSubmitting ? "Saving…" : "Save Changes"}</Button></div>
      </form>
    </div>
  );
}
