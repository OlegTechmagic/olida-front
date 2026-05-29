import { useState } from 'react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '../../../components/ui/alert-dialog';
import { deleteRoom, type RoomDto } from './useRoomsApi';

interface RemoveRoomDialogProps {
  room: RoomDto | null;
  onClose: () => void;
  onDeleted: () => void;
}

export function RemoveRoomDialog({ room, onClose, onDeleted }: RemoveRoomDialogProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDelete() {
    if (!room) return;
    setIsDeleting(true);
    setError(null);
    try {
      await deleteRoom(room.id);
      onDeleted();
    } catch {
      setError('Could not delete this room. Please try again.');
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <AlertDialog open={room !== null} onOpenChange={(v) => !v && onClose()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this room?</AlertDialogTitle>
          <AlertDialogDescription>
            {room ? `"${room.name}" will be permanently deleted. This cannot be undone.` : ''}
          </AlertDialogDescription>
        </AlertDialogHeader>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <AlertDialogFooter>
          <AlertDialogCancel onClick={onClose}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={(e) => {
              e.preventDefault();
              void handleDelete();
            }}
            disabled={isDeleting}
          >
            {isDeleting ? 'Deleting…' : 'Delete'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
