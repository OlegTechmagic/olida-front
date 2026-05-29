import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { Badge } from '../../../components/ui/badge';
import { useAuth } from '../../auth/useAuth';
import { PlanSettingsForm } from './PlanSettingsForm';
import { PlanStatusToggle } from './PlanStatusToggle';
import { PlanMembersList } from './PlanMembersList';
import { getPlan, type PlanDto } from './useMembershipsApi';

export default function MembershipDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isSuperAdmin = user?.role === 'super_admin';

  const [plan, setPlan] = useState<PlanDto | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    setIsLoading(true);
    getPlan(id)
      .then((data) => {
        if (!cancelled) setPlan(data);
      })
      .catch(() => {
        if (!cancelled) navigate('/admin/memberships', { replace: true });
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id, navigate]);

  if (isLoading) return <p className="p-6 text-sm text-muted-foreground">Loading…</p>;
  if (!plan) return null;

  return (
    <div className="flex flex-col gap-8 p-6">
      <button
        type="button"
        onClick={() => navigate('/admin/memberships')}
        className="flex w-fit items-center gap-1 rounded-full px-1 text-sm font-medium text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <ChevronLeft aria-hidden="true" className="h-4 w-4" />
        Back to Memberships
      </button>

      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">{plan.name}</h1>
        {isSuperAdmin ? (
          <PlanStatusToggle plan={plan} onChanged={setPlan} />
        ) : (
          <Badge variant={plan.status === 'active' ? 'default' : 'secondary'}>
            {plan.status === 'active' ? 'Active' : 'Inactive'}
          </Badge>
        )}
      </div>

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold text-foreground">Plan Settings</h2>
        <PlanSettingsForm plan={plan} readOnly={!isSuperAdmin} onSaved={setPlan} />
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold text-foreground">Members on this plan</h2>
        <PlanMembersList members={plan.members ?? []} />
      </section>
    </div>
  );
}
