import { useState } from 'react';
import { Switch } from '../../../components/ui/switch';
import { updatePlan, type PlanDto } from './useMembershipsApi';

interface PlanStatusToggleProps {
  plan: PlanDto;
  onChanged: (plan: PlanDto) => void;
}

export function PlanStatusToggle({ plan, onChanged }: PlanStatusToggleProps) {
  const [pending, setPending] = useState(false);
  const isActive = plan.status === 'active';

  async function handleToggle(next: boolean) {
    const nextStatus = next ? 'active' : 'inactive';
    setPending(true);
    onChanged({ ...plan, status: nextStatus }); // optimistic
    try {
      const updated = await updatePlan(plan.id, { status: nextStatus });
      onChanged(updated);
    } catch {
      onChanged({ ...plan, status: plan.status }); // rollback
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex items-center gap-2">
      <Switch checked={isActive} disabled={pending} onCheckedChange={handleToggle} aria-label="Toggle plan status" />
      <span className="text-sm font-medium text-foreground">{isActive ? 'Active' : 'Inactive'}</span>
    </div>
  );
}
