import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../../components/ui/table';
import { Badge } from '../../../components/ui/badge';
import { LocationRowActions } from './LocationRowActions';
import type { LocationDto } from './useLocationsApi';

interface LocationsTableProps {
  locations: LocationDto[];
  canDelete: boolean;
  onRowClick: (location: LocationDto) => void;
  onDelete: (location: LocationDto) => void;
}

export function LocationsTable({ locations, canDelete, onRowClick, onDelete }: LocationsTableProps) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Address</TableHead>
          <TableHead>Rooms</TableHead>
          <TableHead>Visibility</TableHead>
          <TableHead aria-label="Actions" />
        </TableRow>
      </TableHeader>
      <TableBody>
        {locations.map((loc) => (
          <TableRow key={loc.id} className="cursor-pointer" onClick={() => onRowClick(loc)}>
            <TableCell className="font-medium">{loc.name}</TableCell>
            <TableCell className="text-muted-foreground">{loc.address || '—'}</TableCell>
            <TableCell className="text-muted-foreground">{loc.roomCount}</TableCell>
            <TableCell>
              <Badge variant={loc.isVisible ? 'default' : 'secondary'}>
                {loc.isVisible ? 'Visible' : 'Hidden'}
              </Badge>
            </TableCell>
            <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
              <LocationRowActions
                location={loc}
                canDelete={canDelete}
                onViewDetails={onRowClick}
                onDelete={onDelete}
              />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
