import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../../components/ui/table';
import { Badge } from '../../../components/ui/badge';
import { MembershipRowActions } from './MembershipRowActions';
import type { PlanBaseType, PlanDto } from './useMembershipsApi';

export const BASE_TYPE_LABEL: Record<PlanBaseType, string> = {
  virtual: 'Virtual',
  standard: 'Standard',
  full_day: 'Full-day',
};

export function formatPrice(price: number, interval: 'monthly' | 'annual'): string {
  return `$${price.toFixed(2)} / ${interval === 'monthly' ? 'mo' : 'yr'}`;
}

interface MembershipsTableProps {
  plans: PlanDto[];
  onRowClick: (plan: PlanDto) => void;
}

export function MembershipsTable({ plans, onRowClick }: MembershipsTableProps) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Base Type</TableHead>
          <TableHead>Price</TableHead>
          <TableHead>Credits</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Members</TableHead>
          <TableHead aria-label="Actions" />
        </TableRow>
      </TableHeader>
      <TableBody>
        {plans.map((plan) => (
          <TableRow key={plan.id} className="cursor-pointer" onClick={() => onRowClick(plan)}>
            <TableCell className="font-medium">{plan.name}</TableCell>
            <TableCell><Badge variant="outline">{BASE_TYPE_LABEL[plan.template.baseType]}</Badge></TableCell>
            <TableCell className="text-muted-foreground">{formatPrice(plan.price, plan.billingInterval)}</TableCell>
            <TableCell className="text-muted-foreground">{plan.credits}</TableCell>
            <TableCell>
              <Badge variant={plan.status === 'active' ? 'default' : 'secondary'}>
                {plan.status === 'active' ? 'Active' : 'Inactive'}
              </Badge>
            </TableCell>
            <TableCell className="text-muted-foreground">{plan.memberCount}</TableCell>
            <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
              <MembershipRowActions plan={plan} onViewDetails={onRowClick} />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
