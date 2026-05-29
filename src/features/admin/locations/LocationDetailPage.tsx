import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ChevronLeft, Plus } from 'lucide-react';
import { Button } from '../../../components/ui/button';
import { LocationSettingsForm } from './LocationSettingsForm';
import { LocationVisibilityToggle } from './LocationVisibilityToggle';
import { LocationPhotoGallery } from './LocationPhotoGallery';
import { RoomsTable } from './RoomsTable';
import { RoomPanel } from './RoomPanel';
import { RemoveRoomDialog } from './RemoveRoomDialog';
import { getLocation, type LocationDto } from './useLocationsApi';
import { listRooms, type RoomDto } from './useRoomsApi';

export default function LocationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [location, setLocation] = useState<LocationDto | null>(null);
  const [rooms, setRooms] = useState<RoomDto[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [roomPanelOpen, setRoomPanelOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState<RoomDto | null>(null);
  const [removeRoomTarget, setRemoveRoomTarget] = useState<RoomDto | null>(null);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    setIsLoading(true);
    getLocation(id, { includeRooms: true })
      .then((data) => {
        if (cancelled) return;
        setLocation(data);
        setRooms(data.rooms ?? []);
      })
      .catch(() => {
        if (!cancelled) navigate('/admin/locations', { replace: true });
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id, navigate]);

  function reloadRooms() {
    if (!id) return;
    listRooms(id).then(setRooms).catch(() => undefined);
  }

  if (isLoading) return <p className="p-6 text-sm text-muted-foreground">Loading…</p>;
  if (!location) return null;

  return (
    <div className="flex flex-col gap-8 p-6">
      <button
        type="button"
        onClick={() => navigate('/admin/locations')}
        className="flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-full w-fit px-1"
      >
        <ChevronLeft aria-hidden="true" className="h-4 w-4" />
        Back to Locations
      </button>

      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">{location.name}</h1>
        <LocationVisibilityToggle location={location} onChanged={setLocation} />
      </div>

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold text-foreground">Location Settings</h2>
        <LocationSettingsForm location={location} onSaved={setLocation} />
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold text-foreground">Photos</h2>
        <LocationPhotoGallery location={location} onChanged={setLocation} />
      </section>

      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground">Rooms</h2>
          <Button
            onClick={() => {
              setEditingRoom(null);
              setRoomPanelOpen(true);
            }}
          >
            <Plus aria-hidden="true" className="h-4 w-4" />
            Add Room
          </Button>
        </div>
        {rooms.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border py-12 text-center text-sm text-muted-foreground">
            No rooms yet. Add the first one.
          </p>
        ) : (
          <RoomsTable
            rooms={rooms}
            onEdit={(room) => {
              setEditingRoom(room);
              setRoomPanelOpen(true);
            }}
            onDelete={setRemoveRoomTarget}
          />
        )}
      </section>

      <RoomPanel
        open={roomPanelOpen}
        locationId={location.id}
        room={editingRoom}
        onClose={() => setRoomPanelOpen(false)}
        onSaved={() => {
          setRoomPanelOpen(false);
          setEditingRoom(null);
          reloadRooms();
        }}
      />
      <RemoveRoomDialog
        room={removeRoomTarget}
        onClose={() => setRemoveRoomTarget(null)}
        onDeleted={() => {
          setRemoveRoomTarget(null);
          reloadRooms();
        }}
      />
    </div>
  );
}
