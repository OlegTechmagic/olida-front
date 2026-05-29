import api from '../../../lib/api';
import { invalidateReferenceData } from '../useReferenceData';
import type { RoomDto } from './useRoomsApi';

export type Amenity = 'wifi' | 'parking' | 'coffee' | 'whiteboard';

export interface OperatingHoursEntry {
  open: string | null;
  close: string | null;
}

export interface LocationPhoto {
  filename: string;
  url: string;
}

export interface LocationDto {
  id: string;
  name: string;
  address: string;
  contactPhone: string | null;
  contactEmail: string | null;
  operatingHours: OperatingHoursEntry[];
  amenities: Amenity[];
  photos: LocationPhoto[];
  isVisible: boolean;
  roomCount: number;
  rooms?: RoomDto[];
  createdAt: string;
}

export interface CreateLocationInput {
  name: string;
  address?: string;
  contactPhone?: string | null;
  contactEmail?: string | null;
  operatingHours?: OperatingHoursEntry[];
  amenities?: Amenity[];
}

export interface UpdateLocationInput {
  name?: string;
  address?: string;
  contactPhone?: string | null;
  contactEmail?: string | null;
  operatingHours?: OperatingHoursEntry[];
  amenities?: Amenity[];
  isVisible?: boolean;
}

export async function listLocations(): Promise<LocationDto[]> {
  const { data } = await api.get<LocationDto[]>('/admin/locations');
  return data;
}

export async function getLocation(
  id: string,
  opts: { includeRooms?: boolean } = {},
): Promise<LocationDto> {
  const qs = opts.includeRooms ? '?include=rooms' : '';
  const { data } = await api.get<LocationDto>(`/admin/locations/${id}${qs}`);
  return data;
}

export async function createLocation(input: CreateLocationInput): Promise<LocationDto> {
  const { data } = await api.post<LocationDto>('/admin/locations', input);
  invalidateReferenceData();
  return data;
}

export async function updateLocation(id: string, input: UpdateLocationInput): Promise<LocationDto> {
  const { data } = await api.patch<LocationDto>(`/admin/locations/${id}`, input);
  invalidateReferenceData();
  return data;
}

export async function deleteLocation(id: string): Promise<void> {
  await api.delete(`/admin/locations/${id}`);
  invalidateReferenceData();
}

export async function uploadLocationPhotos(id: string, files: File[]): Promise<LocationDto> {
  const form = new FormData();
  for (const file of files) form.append('files', file);
  const { data } = await api.post<LocationDto>(`/admin/locations/${id}/photos`, form);
  return data;
}

export async function deleteLocationPhoto(id: string, filename: string): Promise<LocationDto> {
  const { data } = await api.delete<LocationDto>(
    `/admin/locations/${id}/photos/${encodeURIComponent(filename)}`,
  );
  return data;
}
