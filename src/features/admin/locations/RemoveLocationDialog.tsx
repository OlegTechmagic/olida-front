import { useEffect, useState } from 'react';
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
import { deleteLocation, type LocationDto } from './useLocationsApi';

interface RemoveLocationDialogProps {
  location: LocationDto | null;
  onClose: () => void;
  onDeleted: () => void;
}

interface BlockedState {
  affectedMemberCount: number;
  affectedMemberEmails: string[];
}

function isAxiosError(err: unknown): err is {
  response?: { status?: number; data?: { affectedMemberCount?: number; affectedMemberEmails?: string[] } };
} {
  return typeof err === 'object' && err !== null && 'response' in err;
}

export function RemoveLocationDialog({ location, onClose, onDeleted }: RemoveLocationDialogProps) {
  const [blocked, setBlocked] = useState<BlockedState | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (location) {
      setBlocked(null);
      setError(null);
      setIsDeleting(false);
    }
  }, [location]);

  async function handleDelete() {
    if (!location) return;
    setIsDeleting(true);
    setError(null);
    try {
      await deleteLocation(location.id);
      onDeleted();
    } catch (err: unknown) {
      if (isAxiosError(err) && err.response?.status === 409) {
        setBlocked({
          affectedMemberCount: err.response.data?.affectedMemberCount ?? 0,
          affectedMemberEmails: err.response.data?.affectedMemberEmails ?? [],
        });
      } else {
        setError('Could not delete this location. Please try again.');
      }
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <AlertDialog open={location !== null} onOpenChange={(v) => !v && onClose()}>
      <AlertDialogContent>
        {blocked ? (
          <>
            <AlertDialogHeader>
              <AlertDialogTitle>Cannot delete this location</AlertDialogTitle>
              <AlertDialogDescription>
                {blocked.affectedMemberCount} member(s) have this as their home location:
              </AlertDialogDescription>
            </AlertDialogHeader>
            <ul className="list-disc pl-5 text-sm text-foreground">
              {blocked.affectedMemberEmails.map((email) => (
                <li key={email}>{email}</li>
              ))}
              {blocked.affectedMemberCount > blocked.affectedMemberEmails.length && (
                <li className="text-muted-foreground">
                  …and {blocked.affectedMemberCount - blocked.affectedMemberEmails.length} more
                </li>
              )}
            </ul>
            <AlertDialogFooter>
              <AlertDialogAction onClick={onClose}>Got it</AlertDialogAction>
            </AlertDialogFooter>
          </>
        ) : (
          <>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete this location?</AlertDialogTitle>
              <AlertDialogDescription>
                This will permanently delete this location, its rooms, and all photos. This cannot be undone.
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
          </>
        )}
      </AlertDialogContent>
    </AlertDialog>
  );
}
