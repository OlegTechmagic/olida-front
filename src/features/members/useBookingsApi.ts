import api from '../../lib/api';

export type RoomType = 'interior' | 'window' | 'suite' | 'group';
export type BookingType = 'hourly' | 'full_day';
export type BookingStatus = 'confirmed' | 'cancelled';

export interface AvailabilityBooking {
  startTime: string;
  endTime: string;
  bookingType: BookingType;
}

export interface Availability {
  roomId: string;
  date: string;
  operatingHours: { open: string; close: string } | null;
  isFullDayAvailable: boolean;
  bookings: AvailabilityBooking[];
}

export interface Booking {
  id: string;
  roomId: string;
  roomName: string;
  roomType: RoomType;
  locationId: string;
  locationName: string;
  locationAddress: string;
  date: string;
  bookingType: BookingType;
  startTime: string | null;
  endTime: string | null;
  status: BookingStatus;
  createdAt: string;
}

export interface CreateBookingPayload {
  roomId: string;
  date: string;
  bookingType: BookingType;
  startTime?: string;
  endTime?: string;
}

export const ROOM_TYPE_LABEL: Record<RoomType, string> = {
  interior: 'Interior',
  window: 'Window',
  suite: 'Suite',
  group: 'Group',
};

export async function getAvailability(roomId: string, date: string): Promise<Availability> {
  const { data } = await api.get<Availability>(`/portal/rooms/${roomId}/availability`, { params: { date } });
  return data;
}

export async function createBooking(payload: CreateBookingPayload): Promise<Booking> {
  const { data } = await api.post<Booking>('/portal/bookings', payload);
  return data;
}

export async function listMyBookings(): Promise<Booking[]> {
  const { data } = await api.get<Booking[]>('/portal/bookings');
  return data;
}

export async function cancelBooking(id: string): Promise<Booking> {
  const { data } = await api.patch<Booking>(`/portal/bookings/${id}/cancel`);
  return data;
}

/** Pull a human message out of a Nest error response (string or string[]). */
export function bookingErrorMessage(err: unknown, fallback: string): string {
  const msg = (err as { response?: { data?: { message?: string | string[] } } })?.response?.data?.message;
  if (Array.isArray(msg)) return msg.join(', ');
  if (typeof msg === 'string') return msg;
  return fallback;
}
