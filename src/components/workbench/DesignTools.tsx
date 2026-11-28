import { AlignCenter, AlignLeft, AlignRight, Paintbrush, RotateCcw, Sparkles, Undo2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { describeDesignChange, type DesignChange, type DesignPick } from "@/lib/design-mode";

interface Props {
  pick: DesignPick | null;
  change: DesignChange;
  busy: boolean;
  canUndo: boolean;
  canSave: boolean;
  onChange: (change: DesignChange) => void;
  onUndo: () => void;
  onReset: () => void;
  onClose: () => void;
  onSave: () => void;
}

export function DesignTools({ pick, change, busy, canUndo, canSave, onChange, onUndo, onReset, onClose, onSave }: Props) {
  return (
    <aside aria-label="Design tools" className="flex max-h-[45%] shrink-0 flex-col border-t border-border bg-card text-card-foreground sm:max-h-none sm:w-64 sm:border-l sm:border-t-0">
      <div className="flex h-11 shrink-0 items-center gap-2 border-b border-border px-3">
        <Paintbrush className="size-4 text-primary" /><h2 className="flex-1 text-xs font-semibold">Design tools</h2>
        <Button variant="ghost" size="icon" className="size-7" title="Undo edit" aria-label="Undo design edit" disabled={!canUndo || busy} onClick={onUndo}><Undo2 /></Button>
        <Button variant="ghost" size="icon" className="size-7" title="Reset element" aria-label="Reset element" disabled={!pick || busy || !describeDesignChange(pick, change)} onClick={onReset}><RotateCcw /></Button>
        <Button variant="ghost" size="icon" className="size-7" title="Close design tools" aria-label="Close design tools" onClick={onClose}><X /></Button>
      </div>
      <div className="thin-scroll min-h-0 flex-1 overflow-y-auto p-3">
        {!pick ? <div className="py-6 text-center text-xs text-muted-foreground">No element selected</div> : (
          <fieldset disabled={busy} className="space-y-4 disabled:opacity-60">
            <div className="min-w-0 border-b border-border pb-3"><span className="text-xs font-semibold">&lt;{pick.tag}&gt;</span><p className="mt-1 truncate font-mono text-[10px] text-muted-foreground" title={pick.selector}>{pick.selector}</p></div>
            {pick.text !== "" && <label className="block text-xs">Text<textarea dir="auto" rows={2} value={change.text ?? pick.text} onChange={(e) => onChange({ ...change, text: e.target.value })} className="mt-1.5 w-full resize-none rounded-md border border-input bg-background p-2 text-xs outline-none focus:border-primary" /></label>}
            <div className="grid grid-cols-2 gap-2">
              {([ ["color", "Text color"], ["background", "Background"] ] as const).map(([key, label]) => <label key={key} className="text-xs">{label}<input type="color" value={change[key] || pick[key] || "#ffffff"} onChange={(e) => onChange({ ...change, [key]: e.target.value })} className="mt-1.5 h-8 w-full cursor-pointer rounded-md border border-input bg-background" /></label>)}
            </div>
            <section className="space-y-2"><h3 className="text-[10px] font-semibold uppercase text-muted-foreground">Typography</h3>
              <div className="grid grid-cols-2 gap-2">
                {([ ["fontSize", "Font size"], ["lineHeight", "Line height"] ] as const).map(([key, label]) => <label key={key} className="text-xs">{label}<input value={change[key] ?? pick[key] ?? ""} onChange={(e) => onChange({ ...change, [key]: e.target.value })} className="mt-1 h-8 w-full rounded-md border border-input bg-background px-2 text-xs outline-none focus:border-primary" /></label>)}
              </div>
              <label className="block text-xs">Weight<select value={change.fontWeight ?? pick.fontWeight} onChange={(e) => onChange({ ...change, fontWeight: e.target.value })} className="mt-1 h-8 w-full rounded-md border border-input bg-background px-2 text-xs">{[100,200,300,400,500,600,700,800,900].map((weight) => <option key={weight} value={weight}>{weight}</option>)}</select></label>
              <div className="flex gap-1" role="group" aria-label="Text alignment">{([ ["left", AlignLeft], ["center", AlignCenter], ["right", AlignRight] ] as const).map(([value, Icon]) => <Button key={value} variant={(change.textAlign ?? pick.textAlign) === value ? "secondary" : "ghost"} size="icon" className="h-8 flex-1" title={`Align ${value}`} aria-label={`Align ${value}`} aria-pressed={(change.textAlign ?? pick.textAlign) === value} onClick={() => onChange({ ...change, textAlign: value })}><Icon /></Button>)}</div>
            </section>
            <section className="space-y-2"><h3 className="text-[10px] font-semibold uppercase text-muted-foreground">Spacing & shape</h3><div className="grid grid-cols-2 gap-2">{([ ["padding", "Padding"], ["margin", "Margin"], ["radius", "Corners"] ] as const).map(([key, label]) => <label key={key} className="text-xs">{label}<input value={change[key] ?? pick[key] ?? ""} onChange={(e) => onChange({ ...change, [key]: e.target.value })} className="mt-1 h-8 w-full rounded-md border border-input bg-background px-2 text-xs outline-none focus:border-primary" /></label>)}</div></section>
          </fieldset>
        )}
      </div>
      <div className="shrink-0 border-t border-border p-3"><Button size="sm" className="w-full" disabled={busy || !canSave || !pick || !describeDesignChange(pick, change)} onClick={onSave}><Sparkles />Save design</Button></div>
    </aside>
  );
}