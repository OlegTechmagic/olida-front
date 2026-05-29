import { MoreHorizontal } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../../../components/ui/dropdown-menu';
import type { PlanDto } from './useMembershipsApi';

interface MembershipRowActionsProps {
  plan: PlanDto;
  onViewDetails: (plan: PlanDto) => void;
}

export function MembershipRowActions({ plan, onViewDetails }: MembershipRowActionsProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Actions for ${plan.name}`}
        onClick={(e) => e.stopPropagation()}
        className="rounded-full p-2 text-muted-foreground hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <MoreHorizontal aria-hidden="true" className="h-4 w-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onSelect={() => onViewDetails(plan)}>View Details</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
