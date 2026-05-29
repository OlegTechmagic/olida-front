import api from '../../../lib/api';

export type RoomType = 'interior' | 'window' | 'suite' | 'group';

export interface RoomDto {
  id: string;
  locationId: string;
  name: string;
  description: string;
  type: RoomType;
  hourlyRate: number;
  dailyRate: number;
  isVisible: boolean;
  isFullDayAvailable: boolean;
  createdAt: string;
}

export interface CreateRoomInput {
  name: string;
  description?: string;
  type: RoomType;
  hourlyRate: number;
  dailyRate: number;
  isVisible?: boolean;
  isFullDayAvailable?: boolean;
}

export interface UpdateRoomInput {
  name?: string;
  description?: string;
  type?: RoomType;
  hourlyRate?: number;
  dailyRate?: number;
  isVisible?: boolean;
  isFullDayAvailable?: boolean;
}

export async function listRooms(locationId: string): Promise<RoomDto[]> {
  const { data } = await api.get<RoomDto[]>(`/admin/locations/${locationId}/rooms`);
  return data;
}

export async function createRoom(locationId: string, input: CreateRoomInput): Promise<RoomDto> {
  const { data } = await api.post<RoomDto>(`/admin/locations/${locationId}/rooms`, input);
  return data;
}

export async function updateRoom(id: string, input: UpdateRoomInput): Promise<RoomDto> {
  const { data } = await api.patch<RoomDto>(`/admin/rooms/${id}`, input);
  return data;
}

export async function deleteRoom(id: string): Promise<void> {
  await api.delete(`/admin/rooms/${id}`);
}
