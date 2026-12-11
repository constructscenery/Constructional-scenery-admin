import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { recognitionApi } from "@/api/recognition";
import type { RecognitionAward, RecognitionContent, RecognitionDocument, RecognitionProduction } from "@/types/recognition";
import { getErrorMessage } from "@/lib/utils";
import { PageHeader } from "@/components/shared/PageHeader";
import { ImageUpload } from "@/components/shared/ImageUpload";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

const emptyAward = (): RecognitionAward => ({ organisation: "", category: "", distinction: "", year: "" });
const newProduction = (): RecognitionProduction => ({
  id: crypto.randomUUID(), title: "", subtitle: "", year: "", designer: "",
  constructionCredit: "Construct Scenery Limited", imageUrl: "", imageAlt: "", visible: false, awards: [],
});
const queryKey = ["recognition-admin"];

function Field({ label, value, onChange, multiline = false }: { label: string; value: string; onChange: (s: string) => void; multiline?: boolean }) {
  return <label className="block space-y-1"><span className="text-sm font-medium">{label}</span>
    {multiline ? <Textarea value={value} onChange={e => onChange(e.target.value)} rows={3} /> : <Input value={value} onChange={e => onChange(e.target.value)} />}
  </label>;
}

function Editor({ initial }: { initial: RecognitionDocument }) {
  const qc = useQueryClient();
  const [doc, setDoc] = useState(initial);
  const [uploading, setUploading] = useState(0);
  const content = doc.content;
  const patch = (data: Partial<RecognitionContent>) => setDoc(d => ({ ...d, content: { ...d.content, ...data } }));
  const update = (id: string, data: Partial<RecognitionProduction>) => setDoc(d => ({ ...d, content: { ...d.content, productions: d.content.productions.map(p => p.id === id ? { ...p, ...data } : p) } }));
  const move = (index: number, offset: number) => {
    const rows = [...content.productions];
    const target = index + offset;
    if (target < 0 || target >= rows.length) return;
    [rows[index], rows[target]] = [rows[target], rows[index]];
    patch({ productions: rows });
  };
  const save = useMutation({
    mutationFn: () => recognitionApi.save(doc),
    onSuccess: (res) => {
      setDoc(res.data.data);
      qc.setQueryData(queryKey, res.data.data);
      toast.success("Recognition saved");
    },
    onError: e => toast.error(getErrorMessage(e)),
  });
  return <form className="space-y-6" onSubmit={e => { e.preventDefault(); if (!uploading && !save.isPending) save.mutate(); }}>
    <fieldset disabled={save.isPending || uploading > 0} className="space-y-6">
      <div className="rounded-lg border p-5 space-y-4">
        <h2 className="text-lg font-semibold">Section copy</h2>
        <p className="text-sm text-muted-foreground">Draft award claims must be checked against official records and construction credits before publishing. Nothing is visible until the section is enabled and at least one reviewed production is marked visible.</p>
        <label className="flex items-center gap-2"><input type="checkbox" checked={content.enabled} onChange={e => patch({ enabled: e.target.checked })} /> Enable on public website</label>
        <Field label="Small heading" value={content.eyebrow} onChange={eyebrow => patch({ eyebrow })} />
        <Field label="Headline" value={content.headline} onChange={headline => patch({ headline })} />
        <Field label="Introduction" value={content.intro} onChange={intro => patch({ intro })} multiline />
        <Field label="Other productions heading" value={content.otherHeading} onChange={otherHeading => patch({ otherHeading })} />
        <Field label="Thank-you message" value={content.gratitude} onChange={gratitude => patch({ gratitude })} multiline />
        <Field label="Award attribution note" value={content.note} onChange={note => patch({ note })} multiline />
      </div>
      <div className="flex items-center justify-between"><h2 className="text-lg font-semibold">Productions</h2>
        <Button type="button" variant="outline" onClick={() => patch({ productions: [...content.productions, newProduction()] })}>Add production</Button></div>
      <p className="text-sm text-muted-foreground">The first visible production is featured. Use the arrows to change the order. Choose company-hosted photos from the media library.</p>
      {content.productions.map((p, index) => <section key={p.id} className="rounded-lg border p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-semibold">{p.title || "New production"}</h3>
          <div className="flex gap-2">
            <Button type="button" variant="outline" size="sm" disabled={index === 0} onClick={() => move(index, -1)} aria-label="Move up">↑</Button>
            <Button type="button" variant="outline" size="sm" disabled={index === content.productions.length - 1} onClick={() => move(index, 1)} aria-label="Move down">↓</Button>
            <Button type="button" variant="destructive" size="sm" onClick={() => { if (window.confirm("Remove this production when you save?")) patch({ productions: content.productions.filter(row => row.id !== p.id) }); }}>Remove</Button>
          </div>
        </div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={p.visible} onChange={e => update(p.id, { visible: e.target.checked })} /> Reviewed credits and awards — visible when section is enabled</label>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Production title" value={p.title} onChange={title => update(p.id, { title })} />
          <Field label="Client / type" value={p.subtitle} onChange={subtitle => update(p.id, { subtitle })} />
          <Field label="Release year" value={p.year} onChange={year => update(p.id, { year })} />
          <Field label="Production designer" value={p.designer} onChange={designer => update(p.id, { designer })} />
          <Field label="Construction credit (exact scope)" value={p.constructionCredit} onChange={constructionCredit => update(p.id, { constructionCredit })} />
        </div>
        <ImageUpload label="Production photograph" accept="image/*" onUploadingChange={busy => setUploading(n => Math.max(0, n + (busy ? 1 : -1)))} value={p.imageUrl} onChange={imageUrl => update(p.id, { imageUrl })} />
        <Field label="Photograph description (alt text)" value={p.imageAlt} onChange={imageAlt => update(p.id, { imageAlt })} />
        <div className="flex items-center justify-between"><Label>Awards and nominations</Label>
          <Button type="button" variant="outline" size="sm" onClick={() => update(p.id, { awards: [...p.awards, emptyAward()] })}>Add award</Button></div>
        {p.awards.map((a, i) => {
          const edit = (data: Partial<RecognitionAward>) => update(p.id, { awards: p.awards.map((item, n) => n === i ? { ...item, ...data } : item) });
          return <div key={i} className="rounded-md bg-muted/30 p-3 space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Award body" value={a.organisation} onChange={organisation => edit({ organisation })} />
              <Field label="Award year (YYYY)" value={a.year} onChange={year => edit({ year })} />
              <Field label="Category" value={a.category} onChange={category => edit({ category })} />
              <Field label="Result (e.g. Winner / Nominee)" value={a.distinction} onChange={distinction => edit({ distinction })} />
            </div>
            <Button type="button" variant="outline" size="sm" onClick={() => update(p.id, { awards: p.awards.filter((_, n) => n !== i) })}>Remove award</Button>
          </div>;
        })}
      </section>)}
      <div className="sticky bottom-0 flex items-center gap-3 border-t bg-background py-4">
        <Button type="submit" disabled={save.isPending}>{uploading > 0 ? "Uploading photograph…" : save.isPending ? "Saving…" : "Save changes"}</Button>
        <Button type="button" variant="outline" onClick={() => { if (window.confirm("Reload and discard any unsaved changes?")) window.location.reload(); }}>Reload</Button>
        <span className="text-sm text-muted-foreground">{content.enabled ? "Public on save (reviewed entries only)" : "Hidden on save"}</span>
      </div>
    </fieldset>
  </form>;
}

export function Recognition() {
  const query = useQuery({ queryKey, queryFn: () => recognitionApi.get().then(r => r.data.data), staleTime: Infinity });
  return <div><PageHeader title="Awards & Recognition" description="Edit the gratitude-first recognition section at the bottom of the website." />
    {query.isPending ? <p>Loading…</p> : query.isError || !query.data ? <div><p>Unable to load recognition.</p><Button onClick={() => query.refetch()}>Retry</Button></div> : <Editor key={query.data.revision} initial={query.data} />}
  </div>;
}
