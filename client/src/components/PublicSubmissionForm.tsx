import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { formatPortalDateInput } from "@/lib/clientPortal";
import { ArtworkItem, LicenseOption, PrivacyMode, contactChannels, createArtworkItem, formatCurrency, getAvailableFinishes, getAvailableQSizes, getAvailableScopes } from "@/lib/commission";
import { getPublicArtworkOptions, normalizePublicArtworkItem } from "@/lib/publicArtworkOptions";
import { StudioSettings } from "@/lib/studioSettings";
import type { PublicScheduleChoice } from "@/pages/ClientPortalPage";
import { CalendarDays, Check, CheckCircle2, Copy, LoaderCircle, LogIn, Plus, ShieldCheck, Trash2 } from "lucide-react";
import { FloralDivider, GoldHeroBranch } from "@/components/GoldFloral";
import { enUS, ja, ko, zhTW } from "date-fns/locale";
import { ClientTexts, clientValueLabel } from "@/lib/clientI18n";
import type { PortfolioLang } from "@/lib/portfolioI18n";
import { useEffect, useState } from "react";

export type PublicSubmissionFormState = {
  clientName: string;
  contactEmail: string;
  contactChannel: string;
  contactHandle: string;
  referenceUrls: string;
  scheduleChoice: PublicScheduleChoice;
  reservationDate: string;
  artworkItems: ArtworkItem[];
  licenses: LicenseOption[];
  rushDueDate: string;
  privacyMode: PrivacyMode;
  privacyUntil: string;
  characterSettingNote: string;
  poseNote: string;
  costumeDesignNote: string;
  accessoryNote: string;
  requirements: string;
  deliveryNote: string;
  termsAccepted: boolean;
};

type PublicFormProps = {
  form: PublicSubmissionFormState;
  settings: StudioSettings;
  pricingReady: boolean;
  previewAmount: number;
  previewMultiplier: number;
  update: (key: keyof PublicSubmissionFormState, value: PublicSubmissionFormState[keyof PublicSubmissionFormState]) => void;
  onSubmit: () => Promise<void>;
  submitting: boolean;
  loading: boolean;
  signedInWithGoogle: boolean;
  accountEmail: string;
  queueWeekLabel: string | null;
  onGoogle: () => Promise<void>;
  onSignOut: () => void;
  resultCode: string | null;
  onCloseResult: () => void;
  lang: PortfolioLang;
  texts: ClientTexts;
  convertedEstimate: string | null;
};



function publicArtworkItem(settings: StudioSettings): ArtworkItem {
  return normalizePublicArtworkItem(settings) ?? createArtworkItem();
}

export function PublicSubmissionForm({ form, settings, pricingReady, previewAmount, previewMultiplier, update, onSubmit, submitting, loading, signedInWithGoogle, accountEmail, queueWeekLabel, onGoogle, onSignOut, resultCode, onCloseResult, lang, texts: t, convertedEstimate }: PublicFormProps) {
  useEffect(() => {
    if (!pricingReady) return;
    const normalized = form.artworkItems.map((item) => normalizePublicArtworkItem(settings, item)).filter((item): item is ArtworkItem => Boolean(item));
    const changed = normalized.length !== form.artworkItems.length || normalized.some((item, index) => JSON.stringify(item) !== JSON.stringify(form.artworkItems[index]));
    if (changed) update("artworkItems", normalized.length ? normalized : [publicArtworkItem(settings)]);
  }, [form.artworkItems, pricingReady, settings, update]);

  const updateItem = (id: string, patch: Partial<ArtworkItem>) => update("artworkItems", form.artworkItems.map((item) => {
    if (item.id !== id) return item;
    const next = { ...item, ...patch };
    if (patch.artScope === "Q版") return { ...next, qSize: getAvailableQSizes(settings)[0] ?? "2頭身" };
    if (patch.artScope) return { ...next, qSize: null, finishLevel: getAvailableFinishes(settings, patch.artScope)[0] ?? "一般上色" };
    return next;
  }));

  const toggleLicense = (license: LicenseOption, checked: boolean) => {
    let licenses = checked ? [...form.licenses, license] : form.licenses.filter((item) => item !== license);
    if (checked && license === "commercial") licenses = licenses.filter((item) => item !== "promotion");
    if (checked && license === "promotion") licenses = licenses.filter((item) => item !== "commercial");
    update("licenses", Array.from(new Set(licenses)));
  };

  return (
    <section className="client-card mt-5 rounded-[2rem] border border-[#cfd9cf] bg-[#fffdfa] p-5 shadow-[0_14px_32px_rgba(40,59,49,.06)] sm:p-8"><GoldHeroBranch style={{ position: "absolute", top: -58, right: -30, height: 196, width: "auto", opacity: 0.55 }} />
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl" style={{textWrap:"balance"}}>{t.formTitle}</h2><div className="max-w-[220px]"><FloralDivider /></div>
          <p className="mt-1 text-sm leading-6 text-[#456153]" style={{textWrap:"pretty"}}>{t.formSub}</p>
        </div>
        {signedInWithGoogle ? (
          <div className="rounded-xl bg-[#edf5ed] px-3 py-2 text-xs text-[#355b48]"><span className="break-all">{accountEmail}</span><button className="ml-2 underline" onClick={onSignOut}>{t.signOut}</button></div>
        ) : (
          <Button variant="outline" className="client-outline-btn border-[#b9cdbd] text-[#355b48]" onClick={() => void onGoogle()}><LogIn className="mr-1.5 h-4 w-4" />{t.googleFill}</Button>
        )}
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <FormField label={t.name}><Input value={form.clientName} onChange={(event) => update("clientName", event.target.value)} /></FormField>
        <FormField label={t.contactChannel}><Select value={form.contactChannel} onValueChange={(value) => update("contactChannel", value)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{contactChannels.map((channel) => <SelectItem key={channel} value={channel}>{clientValueLabel(lang, channel)}</SelectItem>)}</SelectContent></Select></FormField>
        <FormField label={t.email}><Input type="email" value={form.contactEmail} onChange={(event) => update("contactEmail", event.target.value)} /></FormField>
        <FormField label={t.handle}><Input value={form.contactHandle} onChange={(event) => update("contactHandle", event.target.value)} /></FormField>
      </div>

      <section className="mt-7 border-t border-[#d8ded5] pt-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div><h3 className="font-display text-xl" style={{textWrap:"balance"}}>{t.itemsTitle}</h3><p className="mt-1 text-xs leading-5 text-[#456153]" style={{textWrap:"pretty"}}>{t.itemsSub}</p></div>
          <Button type="button" variant="outline" className="client-outline-btn border-[#b9cdbd] text-[#355b48]" onClick={() => update("artworkItems", [...form.artworkItems, publicArtworkItem(settings)])}><Plus className="mr-1.5 h-4 w-4" />{t.addItem}</Button>
        </div>
        {!pricingReady && <p className="mt-4 rounded-xl bg-[#fff7f1] px-3 py-2 text-sm text-[#8b5238]">{t.pricingNotReady}</p>}
        <div className="mt-4 space-y-4">{form.artworkItems.map((item, index) => <PublicArtworkItem key={item.id} item={item} index={index} settings={settings} lang={lang} texts={t} onChange={(patch) => updateItem(item.id, patch)} onRemove={() => update("artworkItems", form.artworkItems.filter((current) => current.id !== item.id))} removable={form.artworkItems.length > 1} />)}</div>
        <div className="client-sage-box mt-4 rounded-2xl border border-[#b9cdbd] bg-[#edf5ed] p-4"><p className="text-xs font-semibold tracking-[.1em] text-[#456153]">{t.estimate}</p><p className="mt-1 font-display text-2xl font-semibold text-[#283b31]">NT$ {formatCurrency(previewAmount)}{convertedEstimate && <span className="ml-2 text-sm font-medium text-[#456153]">({convertedEstimate})</span>}</p><p className="mt-1 text-xs text-[#456153]" style={{textWrap:"pretty"}}>{t.estimateNote(previewMultiplier.toFixed(1))}{convertedEstimate && t.rateNote ? ` ${t.rateNote}` : ""}</p></div>
      </section>

      <section className="mt-7 border-t border-[#d8ded5] pt-6">
        <h3 className="font-display text-xl" style={{textWrap:"balance"}}>{t.scheduleTitle}</h3>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {([{ value: "queued", title: t.queued, detail: t.queuedDetail(queueWeekLabel) }, { value: "reservation", title: t.reservation, detail: t.reservationDetail }, { value: "rush", title: t.rush, detail: t.rushDetail }] as const).map((option) => <button type="button" key={option.value} onClick={() => update("scheduleChoice", option.value)} data-active={form.scheduleChoice === option.value} className={`client-schedule-option rounded-2xl border p-3 text-left transition ${form.scheduleChoice === option.value ? "border-[#355b48] bg-[#edf5ed]" : "border-[#c9d5ca] bg-[#fffdfa]"}`}><p className="text-sm font-semibold text-[#283b31]">{option.title}</p><p className="mt-1 text-xs leading-5 text-[#456153]">{option.detail}</p></button>)}
        </div>
        {form.scheduleChoice === "reservation" && <FormField label={t.reservationDate} className="mt-4"><PublicDatePicker value={form.reservationDate} onChange={(value) => update("reservationDate", value)} lang={lang} texts={t} /></FormField>}
        {form.scheduleChoice === "rush" && <FormField label={t.rushDate} className="mt-4"><PublicDatePicker value={form.rushDueDate} onChange={(value) => update("rushDueDate", value)} required lang={lang} texts={t} /></FormField>}
        <div className="mt-5 border-t border-[#d8ded5] pt-5">
          <p className="text-sm font-medium text-[#355b48]">{t.rights}</p>
          <div className="mt-3 flex flex-wrap gap-2">{(["commercial", "promotion", "buyout"] as LicenseOption[]).map((license) => <label key={license} className={`inline-flex max-w-full items-center gap-2 rounded-full border px-3 py-1.5 text-xs ${form.licenses.includes(license) ? "border-[#9bb7a0] bg-[#dce9dc] text-[#283b31]" : "border-[#c9d5ca] text-[#355b48]"}`}><Checkbox checked={form.licenses.includes(license)} onCheckedChange={(checked) => toggleLicense(license, Boolean(checked))} />{t.license[license]}</label>)}</div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2"><FormField label={t.privacy}><Select value={form.privacyMode} onValueChange={(value) => update("privacyMode", value as PrivacyMode)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="open">{t.privacyOpen}</SelectItem><SelectItem value="permanent">{t.privacyPermanent}</SelectItem><SelectItem value="until">{t.privacyUntilOpt}</SelectItem></SelectContent></Select></FormField>{form.privacyMode === "until" && <FormField label={t.privacyUntil}><PublicDatePicker value={form.privacyUntil} onChange={(value) => update("privacyUntil", value)} lang={lang} texts={t} /></FormField>}</div>
        </div>
      </section>

      <section className="mt-7 border-t border-[#d8ded5] pt-6"><FormField label={t.referenceUrls}><Textarea value={form.referenceUrls} onChange={(event) => update("referenceUrls", event.target.value)} placeholder={t.referencePlaceholder} /></FormField></section>

      <section className="client-sage-box mt-6 rounded-2xl border border-[#b9cdbd] bg-[#edf5ed] p-4">
        <label className="flex cursor-pointer items-start gap-3">
          <Checkbox checked={form.termsAccepted} onCheckedChange={(checked) => update("termsAccepted", Boolean(checked))} className="mt-0.5" />
          <span className="min-w-0"><span className="block text-sm font-semibold text-[#283b31]">{t.confirmTitle}</span><span className="mt-1 block text-xs leading-5 text-[#456153]" style={{textWrap:"pretty"}}>{t.confirmBody}</span></span>
        </label>
      </section>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#d8ded5] pt-5">
        <p className="max-w-md text-xs leading-5 text-[#6c7e70]"><ShieldCheck className="mr-1 inline h-3.5 w-3.5" />{t.sessionNote}</p>
        <Button disabled={submitting || loading || !form.artworkItems.length || !form.termsAccepted} className="client-primary-btn bg-[#355b48] text-[#fffdfa] hover:bg-[#294a3a]" onClick={() => void onSubmit()}>{submitting && <LoaderCircle className="mr-1.5 h-4 w-4 animate-spin" />}{submitting ? t.sending : t.send}</Button>
      </div>
      <SubmissionCompleteDialog code={resultCode} onClose={onCloseResult} texts={t} />
    </section>
  );
}

function PublicDatePicker({ value, onChange, required = false, lang, texts: t }: { value: string; onChange: (value: string) => void; required?: boolean; lang: PortfolioLang; texts: ClientTexts }) {
  const [open, setOpen] = useState(false);
  const selected = value ? new Date(`${value}T12:00:00`) : undefined;
  const selectDate = (date: Date | undefined) => {
    if (!date) { onChange(""); setOpen(false); return; }
    const next = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    onChange(next);
    setOpen(false);
  };
  return <Popover open={open} onOpenChange={setOpen}><PopoverTrigger asChild><Button type="button" variant="outline" className={`h-10 w-full justify-start border-[#cfd9cf] bg-[#fffdfa] px-3 text-left font-normal hover:bg-[#f4f8f3] ${value ? "text-[#355b48]" : "text-[#6c7e70]"}`}><CalendarDays className="mr-2 h-4 w-4 shrink-0 text-[#6c9575]" /><span>{formatPortalDateInput(value)}</span>{required && <span className="sr-only">{t.required}</span>}</Button></PopoverTrigger><PopoverContent align="start" className="w-auto border-[#cfd9cf] bg-[#fffdfa] p-0"><Calendar mode="single" locale={lang === "en" ? enUS : lang === "ja" ? ja : lang === "ko" ? ko : zhTW} selected={selected} onSelect={selectDate} defaultMonth={selected ?? new Date()} initialFocus /></PopoverContent></Popover>;
}

function SubmissionCompleteDialog({ code, onClose, texts: t }: { code: string | null; onClose: () => void; texts: ClientTexts }) {
  const [copied, setCopied] = useState(false);
  const copyCode = async () => {
    if (!code) return;
    try { await navigator.clipboard.writeText(code); setCopied(true); window.setTimeout(() => setCopied(false), 1800); }
    catch { setCopied(false); }
  };
  return <Dialog open={Boolean(code)} onOpenChange={(open) => { if (!open) onClose(); }}><DialogContent className="rounded-[20px] border border-[rgba(212,163,89,0.55)] bg-[#fffaf0] p-6 text-[#1f382c] sm:max-w-md" showCloseButton={false}><DialogHeader className="items-center text-center"><div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#edf5ed]"><CheckCircle2 className="h-7 w-7 text-[#3e6c50]" /></div><DialogTitle className="font-display text-2xl text-[#283b31]">{t.dialogTitle}</DialogTitle><DialogDescription className="leading-6 text-[#456153]">{t.dialogBody}</DialogDescription></DialogHeader><section className="rounded-[20px] border border-[rgba(212,163,89,0.45)] bg-[#e7efe4] p-4"><p className="text-xs font-semibold tracking-[.1em] text-[#456153]">{t.codeLabel}</p><code className="mt-2 block break-all rounded-xl bg-[#fffdfa] px-3 py-2.5 text-sm font-semibold text-[#283b31]">{code}</code><Button type="button" variant="outline" className="mt-3 w-full rounded-full border-[#9bb7a0] bg-[#fffdfa] text-[#355b48] hover:bg-[#f4f8f3]" onClick={() => void copyCode()}>{copied ? <Check className="mr-1.5 h-4 w-4" /> : <Copy className="mr-1.5 h-4 w-4" />}{copied ? t.copied : t.copyCode}</Button></section><DialogFooter><Button type="button" className="w-full rounded-full bg-[#d4a359] font-bold text-[#1f382c] hover:bg-[#bd8a45] sm:w-auto" onClick={onClose}>{t.saved}</Button></DialogFooter></DialogContent></Dialog>;
}

function PublicArtworkItem({ item, index, settings, onChange, onRemove, removable, lang, texts: t }: { item: ArtworkItem; index: number; settings: StudioSettings; onChange: (patch: Partial<ArtworkItem>) => void; onRemove: () => void; removable: boolean; lang: PortfolioLang; texts: ClientTexts }) {
  const options = getPublicArtworkOptions(settings, item.artScope);
  const scopes = options.scopes;
  const activeScope = options.scope ?? item.artScope;
  const finishes = options.finishes;
  const qSizes = options.qSizes;
  const [countText, setCountText] = useState(String(item.characterCount));
  useEffect(() => { setCountText(String(item.characterCount)); }, [item.characterCount]);
  const updateCount = (value: string) => {
    if (!/^\d*$/.test(value)) return;
    setCountText(value);
    if (value) onChange({ characterCount: Math.max(1, Number(value)) });
  };
  const normalizeCount = () => {
    const value = Math.max(1, Number(countText) || 1);
    setCountText(String(value));
    if (value !== item.characterCount) onChange({ characterCount: value });
  };
  return <article className="rounded-2xl border border-[#d8ded5] bg-[#fffdfa] p-4"><div className="mb-4 flex flex-wrap items-center justify-between gap-2"><p className="font-display text-lg font-semibold text-[#355b48]">{t.itemTitle(index + 1)}</p>{removable && <Button type="button" variant="ghost" size="sm" className="text-[#a9573c]" onClick={onRemove}><Trash2 className="mr-1 h-3.5 w-3.5" />{t.removeItem}</Button>}</div>{scopes.length ? <div className="grid min-w-0 grid-cols-[5.75rem_minmax(0,1fr)] items-end gap-4 sm:grid-cols-[5.75rem_minmax(0,1fr)_minmax(0,1fr)]"><FormField label={t.characters}><Input type="number" inputMode="numeric" min="1" value={countText} onChange={(event) => updateCount(event.target.value)} onBlur={normalizeCount} /></FormField><FormField label={t.scope}><Select value={activeScope} onValueChange={(value) => onChange({ artScope: value as ArtworkItem["artScope"] })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{scopes.map((scope) => <SelectItem key={scope} value={scope}>{clientValueLabel(lang, scope)}</SelectItem>)}</SelectContent></Select></FormField>{activeScope === "Q版" ? <FormField label={t.qSize} className="col-span-2 sm:col-span-1"><Select value={item.qSize ?? qSizes[0]} onValueChange={(value) => onChange({ qSize: value as ArtworkItem["qSize"] })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{qSizes.map((size) => <SelectItem key={size} value={size}>{clientValueLabel(lang, size)}</SelectItem>)}</SelectContent></Select></FormField> : <FormField label={t.finish} className="col-span-2 sm:col-span-1"><Select value={item.finishLevel} onValueChange={(value) => onChange({ finishLevel: value as ArtworkItem["finishLevel"] })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{finishes.map((finish) => <SelectItem key={finish} value={finish}>{clientValueLabel(lang, finish)}</SelectItem>)}</SelectContent></Select></FormField>}</div> : <p className="rounded-xl bg-[#fff7f1] px-3 py-2 text-sm text-[#8b5238]">{t.noOptions}</p>}<FormField label={t.note} className="mt-4"><Textarea className="min-h-20" value={item.note} onChange={(event) => onChange({ note: event.target.value })} /></FormField></article>;
}

function FormField({ label, children, className = "" }: { label: string; children: React.ReactNode; className?: string }) {
  return <label className={`grid min-w-0 content-start gap-2 text-sm font-medium text-[#355b48] ${className}`}><span>{label}</span>{children}</label>;
}
