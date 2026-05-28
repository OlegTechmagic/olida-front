import { Filter } from 'lucide-react';
import { Button } from '../../components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '../../components/ui/dropdown-menu';
import { useReferenceData } from './useReferenceData';
import { useAuth } from '../auth/useAuth';

interface MemberFiltersPopoverProps {
  statusFilter: 'all' | 'active' | 'inactive';
  locationFilter: string | null;
  onStatusChange: (status: 'all' | 'active' | 'inactive') => void;
  onLocationChange: (locationId: string | null) => void;
}

export function MemberFiltersPopover({
  statusFilter,
  locationFilter,
  onStatusChange,
  onLocationChange,
}: MemberFiltersPopoverProps) {
  const { locations } = useReferenceData();
  const { user } = useAuth();
  const allowedLocations =
    user?.role === 'region_admin'
      ? locations.filter((l) => user.locationIds.includes(l.id))
      : locations;

  const activeCount = (statusFilter !== 'all' ? 1 : 0) + (locationFilter ? 1 : 0);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="h-10 gap-2">
          <Filter aria-hidden="true" className="h-4 w-4" />
          Filter
          {activeCount > 0 ? (
            <span className="ml-1 rounded-full bg-primary text-primary-foreground text-xs px-1.5">
              {activeCount}
            </span>
          ) : null}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-72 p-4 flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <span className="text-sm font-medium text-foreground">Status</span>
          <Select
            value={statusFilter}
            onValueChange={(v) => onStatusChange(v as 'all' | 'active' | 'inactive')}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-sm font-medium text-foreground">Home Location</span>
          <Select
            value={locationFilter ?? 'all'}
            onValueChange={(v) => onLocationChange(v === 'all' ? null : v)}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All locations</SelectItem>
              {allowedLocations.map((l) => (
                <SelectItem key={l.id} value={l.id}>
                  {l.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
