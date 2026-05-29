import { MoreHorizontal } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../../../components/ui/dropdown-menu';
import type { LocationDto } from './useLocationsApi';

interface LocationRowActionsProps {
  location: LocationDto;
  canDelete: boolean;
  onViewDetails: (location: LocationDto) => void;
  onDelete: (location: LocationDto) => void;
}

export function LocationRowActions({ location, canDelete, onViewDetails, onDelete }: LocationRowActionsProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Actions for ${location.name}`}
        onClick={(e) => e.stopPropagation()}
        className="rounded-full p-2 text-muted-foreground hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <MoreHorizontal aria-hidden="true" className="h-4 w-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onSelect={() => onViewDetails(location)}>View Details</DropdownMenuItem>
        {canDelete && (
          <DropdownMenuItem
            className="text-destructive hover:bg-destructive/10 focus:bg-destructive/10"
            onSelect={() => onDelete(location)}
          >
            Delete
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
