import { Plus } from 'lucide-react';
import { Button } from '../../components/ui/button';

interface MembersEmptyStateProps {
  isFiltered: boolean;
  onAddMember: () => void;
  onClearFilters: () => void;
}

export function MembersEmptyState({ isFiltered, onAddMember, onClearFilters }: MembersEmptyStateProps) {
  if (isFiltered) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-20 text-center">
        <p className="text-base font-medium text-foreground">No members match the current filters.</p>
        <Button variant="ghost" onClick={onClearFilters}>
          Clear filters
        </Button>
      </div>
    );
  }
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-24 text-center">
      <h2 className="text-base font-semibold text-foreground">Your members list is empty</h2>
      <p className="text-sm text-muted-foreground">
        Add your first member to get started.
      </p>
      <Button onClick={onAddMember}>
        <Plus aria-hidden="true" className="h-4 w-4" />
        Add Member
      </Button>
    </div>
  );
}
