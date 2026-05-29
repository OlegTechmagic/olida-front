import { useRef, useState } from 'react';
import { Upload, X } from 'lucide-react';
import { Button } from '../../../components/ui/button';
import { RemovePhotoDialog } from './RemovePhotoDialog';
import {
  deleteLocationPhoto,
  uploadLocationPhotos,
  type LocationDto,
} from './useLocationsApi';

const MAX_PHOTOS = 20;
const ACCEPTED = 'image/jpeg,image/png,image/webp';

interface LocationPhotoGalleryProps {
  location: LocationDto;
  onChanged: (location: LocationDto) => void;
}

function isAxiosError(err: unknown): err is { response?: { status?: number; data?: { message?: string | string[] } } } {
  return typeof err === 'object' && err !== null && 'response' in err;
}

export function LocationPhotoGallery({ location, onChanged }: LocationPhotoGalleryProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [removeTarget, setRemoveTarget] = useState<string | null>(null);
  const [isRemoving, setIsRemoving] = useState(false);

  const photos = location.photos;
  const atCapacity = photos.length >= MAX_PHOTOS;

  async function handleFiles(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    setError(null);
    setIsUploading(true);
    try {
      const updated = await uploadLocationPhotos(location.id, Array.from(fileList));
      onChanged(updated);
    } catch (err: unknown) {
      if (isAxiosError(err)) {
        const msg = err.response?.data?.message;
        setError(typeof msg === 'string' ? msg : 'Some photos could not be uploaded.');
      } else {
        setError('Some photos could not be uploaded.');
      }
    } finally {
      setIsUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  }

  async function handleRemove() {
    if (!removeTarget) return;
    setIsRemoving(true);
    try {
      const updated = await deleteLocationPhoto(location.id, removeTarget);
      onChanged(updated);
      setRemoveTarget(null);
    } catch {
      setError('Could not remove the photo. Please try again.');
    } finally {
      setIsRemoving(false);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="text-sm text-muted-foreground">{photos.length} of {MAX_PHOTOS}</span>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={atCapacity || isUploading}
          onClick={() => inputRef.current?.click()}
        >
          <Upload aria-hidden="true" className="h-4 w-4" />
          {isUploading ? 'Uploading…' : 'Upload'}
        </Button>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={ACCEPTED}
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
      </div>

      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}

      {photos.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border py-12 text-center text-sm text-muted-foreground">
          No photos yet.
        </p>
      ) : (
        <div className="grid grid-cols-4 gap-3">
          {photos.map((photo) => (
            <div key={photo.filename} className="group relative h-[200px] overflow-hidden rounded-2xl border border-border bg-muted">
              <img src={photo.url} alt="" className="h-full w-full object-cover" />
              <button
                type="button"
                aria-label="Remove photo"
                onClick={() => setRemoveTarget(photo.filename)}
                className="absolute right-2 top-2 rounded-full bg-foreground/60 p-1.5 text-card opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X aria-hidden="true" className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      <RemovePhotoDialog
        open={removeTarget !== null}
        isDeleting={isRemoving}
        onClose={() => setRemoveTarget(null)}
        onConfirm={() => void handleRemove()}
      />
    </div>
  );
}
