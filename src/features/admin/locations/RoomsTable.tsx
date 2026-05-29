import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../../components/ui/table';
import { Badge } from '../../../components/ui/badge';
import { MoreHorizontal } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../../../components/ui/dropdown-menu';
import type { RoomDto } from './useRoomsApi';

const TYPE_LABEL: Record<RoomDto['type'], string> = {
  interior: 'Interior',
  window: 'Window',
  suite: 'Suite',
  group: 'Group',
};

function money(value: number): string {
  return `$${value.toFixed(2)}`;
}

interface RoomsTableProps {
  rooms: RoomDto[];
  onEdit: (room: RoomDto) => void;
  onDelete: (room: RoomDto) => void;
}

export function RoomsTable({ rooms, onEdit, onDelete }: RoomsTableProps) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Type</TableHead>
          <TableHead>Hourly</TableHead>
          <TableHead>Daily</TableHead>
          <TableHead>Visibility</TableHead>
          <TableHead>Full Day</TableHead>
          <TableHead aria-label="Actions" />
        </TableRow>
      </TableHeader>
      <TableBody>
        {rooms.map((room) => (
          <TableRow key={room.id} className="cursor-pointer" onClick={() => onEdit(room)}>
            <TableCell className="font-medium">{room.name}</TableCell>
            <TableCell><Badge variant="outline">{TYPE_LABEL[room.type]}</Badge></TableCell>
            <TableCell className="text-muted-foreground">{money(room.hourlyRate)}</TableCell>
            <TableCell className="text-muted-foreground">{money(room.dailyRate)}</TableCell>
            <TableCell>
              <Badge variant={room.isVisible ? 'default' : 'secondary'}>{room.isVisible ? 'Visible' : 'Hidden'}</Badge>
            </TableCell>
            <TableCell>
              <Badge variant={room.isFullDayAvailable ? 'default' : 'secondary'}>{room.isFullDayAvailable ? 'Yes' : 'No'}</Badge>
            </TableCell>
            <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
              <DropdownMenu>
                <DropdownMenuTrigger
                  aria-label={`Actions for ${room.name}`}
                  className="rounded-full p-2 text-muted-foreground hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <MoreHorizontal aria-hidden="true" className="h-4 w-4" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onSelect={() => onEdit(room)}>Edit</DropdownMenuItem>
                  <DropdownMenuItem
                    className="text-destructive hover:bg-destructive/10 focus:bg-destructive/10"
                    onSelect={() => onDelete(room)}
                  >
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
