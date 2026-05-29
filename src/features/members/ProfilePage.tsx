import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Badge } from '../../components/ui/badge';
import { ChangePasswordSection } from './ChangePasswordSection';
import { getMyProfile, updateMyPhone, type MemberProfile, type PlanBaseType } from './usePortalApi';

const BASE_TYPE_LABEL: Record<PlanBaseType, string> = {
  virtual: 'Virtual',
  standard: 'Standard',
  full_day: 'Full-day',
};

function money(n: number): string {
  return `$${n.toFixed(2)}`;
}

export default function ProfilePage() {
  const [profile, setProfile] = useState<MemberProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [phone, setPhone] = useState('');
  const [phoneSaving, setPhoneSaving] = useState(false);
  const [phoneSaved, setPhoneSaved] = useState(false);
  const [phoneError, setPhoneError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    getMyProfile()
      .then((p) => {
        if (cancelled) return;
        setProfile(p);
        setPhone(p.phone ?? '');
      })
      .catch(() => {
        if (!cancelled) setLoadError('Failed to load your profile.');
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => { cancelled = true; };
  }, []);

  if (isLoading) return <p className="p-6 text-sm text-muted-foreground">Loading…</p>;
  if (loadError || !profile) return <p role="alert" className="p-6 text-sm text-destructive">{loadError ?? 'Profile unavailable.'}</p>;

  const phoneDirty = phone !== (profile.phone ?? '');

  async function savePhone(e: FormEvent) {
    e.preventDefault();
    setPhoneSaving(true);
    setPhoneSaved(false);
    setPhoneError(null);
    try {
      const updated = await updateMyPhone(phone);
      setProfile(updated);
      setPhone(updated.phone ?? '');
      setPhoneSaved(true);
    } catch {
      setPhoneError('Could not save phone. Please try again.');
    } finally {
      setPhoneSaving(false);
    }
  }

  const memberSince = new Date(profile.createdAt).toLocaleDateString();

  return (
    <div className="flex flex-col gap-8 p-6">
      <h1 className="text-2xl font-bold text-foreground">Profile</h1>

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold text-foreground">Account</h2>
        <dl className="grid grid-cols-2 gap-4 text-sm">
          <div><dt className="text-muted-foreground">Name</dt><dd className="text-foreground">{profile.firstName} {profile.lastName}</dd></div>
          <div><dt className="text-muted-foreground">Email</dt><dd className="text-foreground">{profile.email}</dd></div>
          <div><dt className="text-muted-foreground">Member since</dt><dd className="text-foreground">{memberSince}</dd></div>
        </dl>
        <form onSubmit={savePhone} className="flex max-w-sm flex-col gap-1">
          <Label htmlFor="profile-phone">Phone</Label>
          <Input
            id="profile-phone"
            value={phone}
            onChange={(e) => { setPhone(e.target.value); setPhoneSaved(false); }}
            placeholder="+1 555-0100"
          />
          {phoneError && <p role="alert" className="text-sm text-destructive">{phoneError}</p>}
          <div className="mt-2 flex items-center gap-3">
            <Button type="submit" disabled={!phoneDirty || phoneSaving}>{phoneSaving ? 'Saving…' : 'Save'}</Button>
            {phoneSaved && <span role="status" className="text-sm text-primary">Saved.</span>}
          </div>
        </form>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold text-foreground">Membership</h2>
        {profile.membershipPlan ? (
          <dl className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-muted-foreground">Plan</dt>
              <dd className="flex items-center gap-2 text-foreground">
                {profile.membershipPlan.name}
                <Badge variant="outline">{BASE_TYPE_LABEL[profile.membershipPlan.baseType]}</Badge>
              </dd>
            </div>
            <div><dt className="text-muted-foreground">Price</dt><dd className="text-foreground">{money(profile.membershipPlan.price)} / {profile.membershipPlan.billingInterval === 'monthly' ? 'mo' : 'yr'}</dd></div>
            <div><dt className="text-muted-foreground">Credits</dt><dd className="text-foreground">{profile.membershipPlan.credits}</dd></div>
            <div><dt className="text-muted-foreground">Status</dt><dd><Badge variant={profile.membershipPlan.status === 'active' ? 'default' : 'secondary'}>{profile.membershipPlan.status === 'active' ? 'Active' : 'Inactive'}</Badge></dd></div>
          </dl>
        ) : (
          <p className="text-sm text-muted-foreground">—</p>
        )}
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold text-foreground">Home Location</h2>
        {profile.homeLocation ? (
          <p className="text-sm text-foreground">
            {profile.homeLocation.name}
            <br />
            <span className="text-muted-foreground">{profile.homeLocation.address || '—'}</span>
          </p>
        ) : (
          <p className="text-sm text-muted-foreground">—</p>
        )}
      </section>

      <section className="flex max-w-sm flex-col gap-4">
        <ChangePasswordSection />
      </section>
    </div>
  );
}
