import api from '../../lib/api';

export type Amenity = 'wifi' | 'parking' | 'coffee' | 'whiteboard';
export type RoomType = 'interior' | 'window' | 'suite' | 'group';

export interface BrowsePhoto { filename: string; url: string }
export interface OperatingHoursEntry { open: string | null; close: string | null }

export interface BrowseRoom {
  id: string;
  name: string;
  description: string;
  type: RoomType;
  hourlyRate: number;
  dailyRate: number;
  isFullDayAvailable: boolean;
}

export interface BrowseLocation {
  id: string;
  name: string;
  address: string;
  amenities: Amenity[];
  photos: BrowsePhoto[];
  roomCount: number;
}

export interface BrowseLocationDetail {
  id: string;
  name: string;
  address: string;
  contactPhone: string | null;
  contactEmail: string | null;
  operatingHours: OperatingHoursEntry[];
  amenities: Amenity[];
  photos: BrowsePhoto[];
  rooms: BrowseRoom[];
}

export const AMENITY_LABEL: Record<Amenity, string> = {
  wifi: 'WiFi',
  parking: 'Parking',
  coffee: 'Coffee & Refreshments',
  whiteboard: 'Whiteboard & Notes',
};

export const ROOM_TYPE_LABEL: Record<RoomType, string> = {
  interior: 'Interior',
  window: 'Window',
  suite: 'Suite',
  group: 'Group',
};

export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export async function listLocations(): Promise<BrowseLocation[]> {
  const { data } = await api.get<BrowseLocation[]>('/portal/locations');
  return data;
}

export async function getLocation(id: string): Promise<BrowseLocationDetail> {
  const { data } = await api.get<BrowseLocationDetail>(`/portal/locations/${id}`);
  return data;
}
