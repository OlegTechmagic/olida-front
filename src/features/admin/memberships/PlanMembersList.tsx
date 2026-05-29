import type { PlanMember } from './useMembershipsApi';

interface PlanMembersListProps {
  members: PlanMember[];
}

export function PlanMembersList({ members }: PlanMembersListProps) {
  if (members.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-border py-12 text-center text-sm text-muted-foreground">
        No members on this plan.
      </p>
    );
  }
  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm text-muted-foreground">{members.length} member{members.length === 1 ? '' : 's'}</span>
      <ul className="divide-y divide-border rounded-2xl border border-border">
        {members.map((m) => (
          <li key={m.id} className="flex items-center justify-between px-4 py-3">
            <span className="font-medium text-foreground">{m.firstName} {m.lastName}</span>
            <span className="text-sm text-muted-foreground">{m.email}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
