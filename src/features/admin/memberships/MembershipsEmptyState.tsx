import { Plus } from 'lucide-react';
import { Button } from '../../../components/ui/button';

interface MembershipsEmptyStateProps {
  isFiltered: boolean;
  canCreate: boolean;
  onCreate: () => void;
  onClearFilters: () => void;
}

export function MembershipsEmptyState({ isFiltered, canCreate, onCreate, onClearFilters }: MembershipsEmptyStateProps) {
  if (isFiltered) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-20 text-center">
        <p className="text-base font-medium text-foreground">No plans match the current filters.</p>
        <Button variant="ghost" onClick={onClearFilters}>
          Clear filters
        </Button>
      </div>
    );
  }
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-24 text-center">
      <h2 className="text-base font-semibold text-foreground">No membership plans yet</h2>
      <p className="text-sm text-muted-foreground">
        {canCreate ? 'Create your first plan to get started.' : 'No membership plans have been created yet.'}
      </p>
      {canCreate && (
        <Button onClick={onCreate}>
          <Plus aria-hidden="true" className="h-4 w-4" />
          Create Plan
        </Button>
      )}
    </div>
  );
}
