// Small admin building blocks (Indonesian only), shared by Admin.jsx and HomeManager.jsx. All on shadcn/ui.
import Icon from './Icon.jsx'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'

// Labelled text field. `area` = textarea; `hint` renders under the control (may contain chips).
export function Field({ label, value, onChange, area, rows = 3, mono, wide, hint, type = 'text', ...rest }) {
  const Control = area ? Textarea : Input
  return (
    <Label className={`field${wide ? ' wide' : ''}`}>
      <span>{label}</span>
      <Control
        type={area ? undefined : type}
        rows={area ? rows : undefined}
        className={mono ? 'mono' : undefined}
        spellCheck={mono ? false : undefined}
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        {...rest}
      />
      {hint && <small>{hint}</small>}
    </Label>
  )
}

export function OptionSelect({ value, onChange, options, label }) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger aria-label={label}><SelectValue /></SelectTrigger>
      <SelectContent>
        {options.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
      </SelectContent>
    </Select>
  )
}

export function Check({ label, checked, onChange }) {
  return (
    <Label className="check">
      <Checkbox checked={!!checked} onCheckedChange={(v) => onChange(v === true)} />
      <span>{label}</span>
    </Label>
  )
}

export function AdminHead({ title, sub, children }) {
  return (
    <div className="adm-head">
      <div>
        <Badge variant="eyebrow" className="c-amber">Admin</Badge>
        <h1>{title}</h1>
        {sub && <p>{sub}</p>}
      </div>
      <div className="adm-actions">{children}</div>
    </div>
  )
}

// Indonesia / English switch for bilingual content.
export function LangSwitch({ value, onChange }) {
  return (
    <Tabs value={value} onValueChange={onChange}>
      <TabsList className="adm-lang" aria-label="Bahasa konten">
        <TabsTrigger value="id">Indonesia</TabsTrigger>
        <TabsTrigger value="en">English</TabsTrigger>
      </TabsList>
    </Tabs>
  )
}

// Edit + delete, both perfect circles.
export function RowActions({ name, onEdit, onDelete }) {
  return (
    <div className="arow-act">
      <Button variant="round" className="sm" onClick={onEdit} aria-label={`Edit ${name}`}><Icon name="pen" /></Button>
      <Button variant="danger" className="sm" onClick={onDelete} aria-label={`Hapus ${name}`}><Icon name="trash" /></Button>
    </div>
  )
}

// Shows how comma-separated labels will look on the site.
export const chipsOf = (labels, classOf) =>
  labels.length ? <>Tampil sebagai {labels.map((l) => <Badge key={l} className={classOf(l)}>{l}</Badge>)}</> : null
