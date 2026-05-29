import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '../../components/ui/sheet';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../components/ui/select';
import {
  createMember,
  updateMember,
  type MemberDto,
} from './useMembersApi';
import { useReferenceData } from './useReferenceData';
import { useAuth } from '../auth/useAuth';

interface MemberPanelProps {
  open: boolean;
  member: MemberDto | null; // null = create mode
  onClose: () => void;
  onSaved: () => void;
}

interface FormState {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  membershipPlanId: string;
  homeLocationId: string;
}

interface FormErrors {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  membershipPlanId?: string;
  homeLocationId?: string;
  form?: string;
}

const empty: FormState = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  membershipPlanId: '',
  homeLocationId: '',
};

function isAxiosError(err: unknown): err is { response?: { status?: number; data?: { message?: string | string[] } } } {
  return typeof err === 'object' && err !== null && 'response' in err;
}

export function MemberPanel({ open, member, onClose, onSaved }: MemberPanelProps) {
  const { membershipPlans, locations } = useReferenceData();
  const { user } = useAuth();
  const allowedLocations =
    user?.role === 'region_admin'
      ? locations.filter((l) => user.locationIds.includes(l.id))
      : locations;

  const [form, setForm] = useState<FormState>(empty);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (member) {
      setForm({
        firstName: member.firstName,
        lastName: member.lastName,
        email: member.email,
        phone: member.phone ?? '',
        membershipPlanId: member.membershipPlan?.id ?? '',
        homeLocationId: member.homeLocation?.id ?? '',
      });
    } else {
      setForm(empty);
    }
    setErrors({});
  }, [open, member]);

  function setField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((s) => ({ ...s, [key]: value }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrors({});

    const localErrors: FormErrors = {};
    if (!form.firstName.trim()) localErrors.firstName = 'First name is required.';
    if (!form.lastName.trim()) localErrors.lastName = 'Last name is required.';
    if (!form.email.trim()) localErrors.email = 'Email is required.';
    if (!form.membershipPlanId) localErrors.membershipPlanId = 'Membership plan is required.';
    if (!form.homeLocationId) localErrors.homeLocationId = 'Home location is required.';
    if (Object.keys(localErrors).length > 0) {
      setErrors(localErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      if (member) {
        await updateMember(member.id, {
          firstName: form.firstName,
          lastName: form.lastName,
          email: form.email,
          phone: form.phone || undefined,
          membershipPlanId: form.membershipPlanId,
          homeLocationId: form.homeLocationId,
        });
      } else {
        await createMember({
          firstName: form.firstName,
          lastName: form.lastName,
          email: form.email,
          phone: form.phone || undefined,
          membershipPlanId: form.membershipPlanId,
          homeLocationId: form.homeLocationId,
        });
      }
      onSaved();
    } catch (err: unknown) {
      if (isAxiosError(err)) {
        const status = err.response?.status;
        const msg = err.response?.data?.message;
        if (status === 409) setErrors({ email: 'Email already in use.' });
        else if (status === 403) setErrors({ form: 'Not allowed to manage members at this location.' });
        else if (status === 400 && Array.isArray(msg))
          setErrors({ form: msg.join(' ') });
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
      <SheetContent>
        <SheetHeader>
          <SheetTitle>{member ? 'Edit Member' : 'Add New Member'}</SheetTitle>
        </SheetHeader>

        <form onSubmit={handleSubmit} className="flex flex-1 flex-col gap-4 overflow-auto">
          <div className="flex flex-col gap-1">
            <Label htmlFor="firstName">First Name</Label>
            <Input
              id="firstName"
              value={form.firstName}
              onChange={(e) => setField('firstName', e.target.value)}
              placeholder="e.g. John"
              required
              aria-invalid={errors.firstName ? 'true' : undefined}
              aria-describedby={errors.firstName ? 'firstName-error' : undefined}
            />
            {errors.firstName && (
              <p id="firstName-error" role="alert" className="text-sm text-destructive">
                {errors.firstName}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <Label htmlFor="lastName">Last Name</Label>
            <Input
              id="lastName"
              value={form.lastName}
              onChange={(e) => setField('lastName', e.target.value)}
              placeholder="e.g. Smith"
              required
              aria-invalid={errors.lastName ? 'true' : undefined}
              aria-describedby={errors.lastName ? 'lastName-error' : undefined}
            />
            {errors.lastName && (
              <p id="lastName-error" role="alert" className="text-sm text-destructive">
                {errors.lastName}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={form.email}
              onChange={(e) => setField('email', e.target.value)}
              placeholder="e.g. mail@gmail.com"
              required
              aria-invalid={errors.email ? 'true' : undefined}
              aria-describedby={errors.email ? 'email-error' : undefined}
            />
            {errors.email && (
              <p id="email-error" role="alert" className="text-sm text-destructive">
                {errors.email}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <Label htmlFor="phone">Phone Number</Label>
            <div className="flex items-stretch gap-2">
              <span className="inline-flex items-center rounded-full border border-input bg-card px-3 text-sm text-muted-foreground">+1</span>
              <Input
                id="phone"
                value={form.phone}
                onChange={(e) => setField('phone', e.target.value)}
                placeholder="(111) 111-111"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <Label htmlFor="membershipPlan">Membership Plan</Label>
            <Select
              value={form.membershipPlanId}
              onValueChange={(v) => setField('membershipPlanId', v)}
            >
              <SelectTrigger id="membershipPlan" aria-invalid={errors.membershipPlanId ? 'true' : undefined}>
                <SelectValue placeholder="Select a plan" />
              </SelectTrigger>
              <SelectContent>
                {membershipPlans.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.membershipPlanId && (
              <p role="alert" className="text-sm text-destructive">
                {errors.membershipPlanId}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <Label htmlFor="homeLocation">Home Location</Label>
            <Select
              value={form.homeLocationId}
              onValueChange={(v) => setField('homeLocationId', v)}
            >
              <SelectTrigger id="homeLocation" aria-invalid={errors.homeLocationId ? 'true' : undefined}>
                <SelectValue placeholder="Select a location" />
              </SelectTrigger>
              <SelectContent>
                {allowedLocations.map((l) => (
                  <SelectItem key={l.id} value={l.id}>
                    {l.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.homeLocationId && (
              <p role="alert" className="text-sm text-destructive">
                {errors.homeLocationId}
              </p>
            )}
          </div>

          {errors.form && (
            <p role="alert" className="text-sm text-destructive">
              {errors.form}
            </p>
          )}

          <div className="mt-auto flex gap-3 pt-4">
            <Button type="button" variant="outline" className="flex-1" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" className="flex-1" disabled={isSubmitting}>
              {isSubmitting ? 'Saving…' : member ? 'Save Changes' : 'Create Member'}
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
