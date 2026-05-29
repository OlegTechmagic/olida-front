import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../components/ui/table';
import { Badge } from '../../components/ui/badge';
import { MemberRowActions } from './MemberRowActions';
import type { MemberDto } from './useMembersApi';

interface MembersTableProps {
  members: MemberDto[];
  onEdit: (member: MemberDto) => void;
  onToggleStatus: (member: MemberDto) => void;
}

export function MembersTable({ members, onEdit, onToggleStatus }: MembersTableProps) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Email</TableHead>
          <TableHead>Membership Plan</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Home Location</TableHead>
          <TableHead aria-label="Actions" />
        </TableRow>
      </TableHeader>
      <TableBody>
        {members.map((m) => (
          <TableRow key={m.id}>
            <TableCell className="font-medium">
              {m.firstName} {m.lastName}
            </TableCell>
            <TableCell className="text-muted-foreground">{m.email}</TableCell>
            <TableCell>
              {m.membershipPlan ? (
                <Badge variant="default">{m.membershipPlan.name}</Badge>
              ) : (
                <span className="text-muted-foreground">—</span>
              )}
            </TableCell>
            <TableCell>
              <Badge variant={m.isActive ? 'default' : 'secondary'}>
                {m.isActive ? 'Active' : 'Inactive'}
              </Badge>
            </TableCell>
            <TableCell className="text-muted-foreground">
              {m.homeLocation?.name ?? '—'}
            </TableCell>
            <TableCell className="text-right">
              <MemberRowActions
                member={m}
                onEdit={onEdit}
                onToggleStatus={onToggleStatus}
              />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
