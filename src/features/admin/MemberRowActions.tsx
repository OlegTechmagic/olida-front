import { MoreHorizontal } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../../components/ui/dropdown-menu';
import type { MemberDto } from './useMembersApi';

interface MemberRowActionsProps {
  member: MemberDto;
  onEdit: (member: MemberDto) => void;
  onToggleStatus: (member: MemberDto) => void;
}

export function MemberRowActions({ member, onEdit, onToggleStatus }: MemberRowActionsProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Actions for ${member.firstName} ${member.lastName}`}
        className="rounded-full p-2 text-muted-foreground hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <MoreHorizontal aria-hidden="true" className="h-4 w-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onSelect={() => onEdit(member)}>Edit</DropdownMenuItem>
        <DropdownMenuItem onSelect={() => onToggleStatus(member)}>
          {member.isActive ? 'Deactivate' : 'Activate'}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
