import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '../../../components/ui/sheet';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { Textarea } from '../../../components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../../components/ui/select';
import {
  createPlan,
  listTemplates,
  updatePlan,
  type PlanBillingInterval,
  type PlanDto,
  type TemplateDto,
} from './useMembershipsApi';

interface PlanPanelProps {
  open: boolean;
  plan: PlanDto | null; // null = create mode
  onClose: () => void;
  onSaved: () => void;
}

interface FormState {
  templateId: string;
  name: string;
  price: string;
  billingInterval: PlanBillingInterval;
  credits: string;
  description: string;
}

interface FormErrors {
  templateId?: string;
  name?: string;
  price?: string;
  credits?: string;
  form?: string;
}

const EMPTY: FormState = {
  templateId: '',
  name: '',
  price: '',
  billingInterval: 'monthly',
  credits: '',
  description: '',
};

function isAxiosError(err: unknown): err is { response?: { status?: number; data?: { message?: string | string[] } } } {
  return typeof err === 'object' && err !== null && 'response' in err;
}

export function PlanPanel({ open, plan, onClose, onSaved }: PlanPanelProps) {
  const [templates, setTemplates] = useState<TemplateDto[]>([]);
  const [form, setForm] = useState<FormState>(EMPTY);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (plan) {
      setForm({
        templateId: plan.template.id,
        name: plan.name,
        price: String(plan.price),
        billingInterval: plan.billingInterval,
        credits: String(plan.credits),
        description: plan.description,
      });
    } else {
      setForm(EMPTY);
    }
    setErrors({});
    if (!plan) {
      listTemplates().then(setTemplates).catch(() => setTemplates([]));
    }
  }, [open, plan]);

  function setField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((s) => ({ ...s, [key]: value }));
  }

  function onTemplateChange(templateId: string) {
    const t = templates.find((x) => x.id === templateId);
    setForm((s) => ({
      ...s,
      templateId,
      price: t ? String(t.defaultPrice) : s.price,
      credits: t ? String(t.defaultCredits) : s.credits,
      billingInterval: t ? t.defaultBillingInterval : s.billingInterval,
    }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const next: FormErrors = {};
    if (!plan && !form.templateId) next.templateId = 'Base template is required.';
    if (!form.name.trim()) next.name = 'Name is required.';
    const price = Number(form.price);
    const credits = Number(form.credits);
    if (form.price === '' || Number.isNaN(price) || price < 0) next.price = 'Enter a valid price.';
    if (form.credits === '' || !Number.isInteger(credits) || credits < 0) next.credits = 'Enter a valid whole number of credits.';
    if (Object.keys(next).length > 0) {
      setErrors(next);
      return;
    }
    setErrors({});
    setIsSubmitting(true);
    try {
      if (plan) {
        await updatePlan(plan.id, {
          name: form.name.trim(),
          price,
          billingInterval: form.billingInterval,
          credits,
          description: form.description.trim() || undefined,
        });
      } else {
        await createPlan({
          templateId: form.templateId,
          name: form.name.trim(),
          price,
          billingInterval: form.billingInterval,
          credits,
          description: form.description.trim() || undefined,
        });
      }
      onSaved();
    } catch (err: unknown) {
      if (isAxiosError(err)) {
        const status = err.response?.status;
        const msg = err.response?.data?.message;
        if (status === 409) setErrors({ name: 'Membership plan name already in use.' });
        else if (status === 403) setErrors({ form: 'Only super_admin can manage membership plans.' });
        else if (status === 400 && Array.isArray(msg)) setErrors({ form: msg.join(' ') });
        else setErrors({ form: typeof msg === 'string' ? msg : 'Something went wrong. Please try again.' });
      } else {
        setErrors({ form: 'Something went wrong. Please try again.' });
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Sheet open={open} onOpenChange={(v) => !v && onClose()}>
      <SheetContent className="overflow-y-auto">
        <SheetHeader>
          <SheetTitle>{plan ? 'Edit Plan' : 'Create Plan'}</SheetTitle>
        </SheetHeader>
        <form onSubmit={handleSubmit} className="flex flex-1 flex-col gap-4">
          <div className="flex flex-col gap-1">
            <Label htmlFor="plan-template">Base Template</Label>
            {plan ? (
              <Input id="plan-template" value={plan.template.name} disabled />
            ) : (
              <Select value={form.templateId} onValueChange={onTemplateChange}>
                <SelectTrigger id="plan-template" aria-invalid={errors.templateId ? 'true' : undefined}>
                  <SelectValue placeholder="Select a base template" />
                </SelectTrigger>
                <SelectContent>
                  {templates.map((t) => (
                    <SelectItem key={t.id} value={t.id}>
                      {t.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            {errors.templateId && <p role="alert" className="text-sm text-destructive">{errors.templateId}</p>}
          </div>

          <div className="flex flex-col gap-1">
            <Label htmlFor="plan-name">Name</Label>
            <Input
              id="plan-name"
              value={form.name}
              onChange={(e) => setField('name', e.target.value)}
              required
              aria-invalid={errors.name ? 'true' : undefined}
            />
            {errors.name && <p role="alert" className="text-sm text-destructive">{errors.name}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <Label htmlFor="plan-price">Price</Label>
              <div className="flex items-stretch gap-2">
                <span className="inline-flex items-center rounded-full border border-input bg-card px-3 text-sm text-muted-foreground">$</span>
                <Input
                  id="plan-price"
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.price}
                  onChange={(e) => setField('price', e.target.value)}
                  aria-invalid={errors.price ? 'true' : undefined}
                />
              </div>
              {errors.price && <p role="alert" className="text-sm text-destructive">{errors.price}</p>}
            </div>
            <div className="flex flex-col gap-1">
              <Label htmlFor="plan-interval">Billing Interval</Label>
              <Select value={form.billingInterval} onValueChange={(v) => setField('billingInterval', v as PlanBillingInterval)}>
                <SelectTrigger id="plan-interval"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="monthly">Monthly</SelectItem>
                  <SelectItem value="annual">Annual</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <Label htmlFor="plan-credits">Credits</Label>
            <Input
              id="plan-credits"
              type="number"
              min="0"
              step="1"
              value={form.credits}
              onChange={(e) => setField('credits', e.target.value)}
              aria-invalid={errors.credits ? 'true' : undefined}
            />
            {errors.credits && <p role="alert" className="text-sm text-destructive">{errors.credits}</p>}
          </div>

          <div className="flex flex-col gap-1">
            <Label htmlFor="plan-desc">Description</Label>
            <Textarea id="plan-desc" value={form.description} onChange={(e) => setField('description', e.target.value)} />
          </div>

          {errors.form && <p role="alert" className="text-sm text-destructive">{errors.form}</p>}

          <div className="mt-auto flex gap-3 pt-4">
            <Button type="button" variant="outline" className="flex-1" onClick={onClose}>Cancel</Button>
            <Button type="submit" className="flex-1" disabled={isSubmitting}>
              {isSubmitting ? 'Saving…' : plan ? 'Save Changes' : 'Create Plan'}
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
