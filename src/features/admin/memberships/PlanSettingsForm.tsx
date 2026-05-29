import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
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
import { BASE_TYPE_LABEL } from './MembershipsTable';
import {
  updatePlan,
  type PlanBillingInterval,
  type PlanDto,
  type UpdatePlanInput,
} from './useMembershipsApi';

interface PlanSettingsFormProps {
  plan: PlanDto;
  readOnly: boolean;
  onSaved: (plan: PlanDto) => void;
}

function isAxiosError(err: unknown): err is { response?: { status?: number; data?: { message?: string | string[] } } } {
  return typeof err === 'object' && err !== null && 'response' in err;
}

export function PlanSettingsForm({ plan, readOnly, onSaved }: PlanSettingsFormProps) {
  const [name, setName] = useState(plan.name);
  const [price, setPrice] = useState(String(plan.price));
  const [billingInterval, setBillingInterval] = useState<PlanBillingInterval>(plan.billingInterval);
  const [credits, setCredits] = useState(String(plan.credits));
  const [description, setDescription] = useState(plan.description);
  const [errors, setErrors] = useState<{ name?: string; price?: string; credits?: string; form?: string }>({});
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setName(plan.name);
    setPrice(String(plan.price));
    setBillingInterval(plan.billingInterval);
    setCredits(String(plan.credits));
    setDescription(plan.description);
    setErrors({});
  }, [plan]);

  if (readOnly) {
    return (
      <dl className="grid grid-cols-2 gap-4 text-sm">
        <div><dt className="text-muted-foreground">Base Template</dt><dd className="text-foreground">{plan.template.name} ({BASE_TYPE_LABEL[plan.template.baseType]})</dd></div>
        <div><dt className="text-muted-foreground">Name</dt><dd className="text-foreground">{plan.name}</dd></div>
        <div><dt className="text-muted-foreground">Price</dt><dd className="text-foreground">${plan.price.toFixed(2)} / {plan.billingInterval === 'monthly' ? 'mo' : 'yr'}</dd></div>
        <div><dt className="text-muted-foreground">Credits</dt><dd className="text-foreground">{plan.credits}</dd></div>
        <div className="col-span-2"><dt className="text-muted-foreground">Description</dt><dd className="text-foreground">{plan.description || '—'}</dd></div>
      </dl>
    );
  }

  const dirty =
    name !== plan.name ||
    price !== String(plan.price) ||
    billingInterval !== plan.billingInterval ||
    credits !== String(plan.credits) ||
    description !== plan.description;

  function buildPayload(): UpdatePlanInput {
    const payload: UpdatePlanInput = {};
    if (name !== plan.name) payload.name = name.trim();
    if (price !== String(plan.price)) payload.price = Number(price);
    if (billingInterval !== plan.billingInterval) payload.billingInterval = billingInterval;
    if (credits !== String(plan.credits)) payload.credits = Number(credits);
    if (description !== plan.description) payload.description = description.trim();
    return payload;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const next: typeof errors = {};
    if (!name.trim()) next.name = 'Name is required.';
    const priceNum = Number(price);
    const creditsNum = Number(credits);
    if (price === '' || Number.isNaN(priceNum) || priceNum < 0) next.price = 'Enter a valid price.';
    if (credits === '' || !Number.isInteger(creditsNum) || creditsNum < 0) next.credits = 'Enter a valid whole number of credits.';
    if (Object.keys(next).length > 0) {
      setErrors(next);
      return;
    }
    setErrors({});
    setIsSaving(true);
    try {
      const updated = await updatePlan(plan.id, buildPayload());
      onSaved(updated);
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
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-1">
          <Label>Base Template</Label>
          <Input value={`${plan.template.name} (${BASE_TYPE_LABEL[plan.template.baseType]})`} disabled />
        </div>
        <div className="flex flex-col gap-1">
          <Label htmlFor="ps-name">Name</Label>
          <Input id="ps-name" value={name} onChange={(e) => setName(e.target.value)} aria-invalid={errors.name ? 'true' : undefined} />
          {errors.name && <p role="alert" className="text-sm text-destructive">{errors.name}</p>}
        </div>
        <div className="flex flex-col gap-1">
          <Label htmlFor="ps-price">Price</Label>
          <div className="flex items-stretch gap-2">
            <span className="inline-flex items-center rounded-full border border-input bg-card px-3 text-sm text-muted-foreground">$</span>
            <Input id="ps-price" type="number" min="0" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} aria-invalid={errors.price ? 'true' : undefined} />
          </div>
          {errors.price && <p role="alert" className="text-sm text-destructive">{errors.price}</p>}
        </div>
        <div className="flex flex-col gap-1">
          <Label htmlFor="ps-interval">Billing Interval</Label>
          <Select value={billingInterval} onValueChange={(v) => setBillingInterval(v as PlanBillingInterval)}>
            <SelectTrigger id="ps-interval"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="monthly">Monthly</SelectItem>
              <SelectItem value="annual">Annual</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-col gap-1">
          <Label htmlFor="ps-credits">Credits</Label>
          <Input id="ps-credits" type="number" min="0" step="1" value={credits} onChange={(e) => setCredits(e.target.value)} aria-invalid={errors.credits ? 'true' : undefined} />
          {errors.credits && <p role="alert" className="text-sm text-destructive">{errors.credits}</p>}
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <Label htmlFor="ps-desc">Description</Label>
        <Textarea id="ps-desc" value={description} onChange={(e) => setDescription(e.target.value)} />
      </div>

      {errors.form && <p role="alert" className="text-sm text-destructive">{errors.form}</p>}

      <div>
        <Button type="submit" disabled={!dirty || isSaving}>{isSaving ? 'Saving…' : 'Save Changes'}</Button>
      </div>
    </form>
  );
}
