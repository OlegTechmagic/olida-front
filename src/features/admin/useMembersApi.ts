import api from '../../lib/api';

export interface MemberDto {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  role: 'super_admin' | 'region_admin' | 'member';
  isActive: boolean;
  membershipPlan: { id: string; name: string; baseType: 'virtual' | 'standard' | 'full_day' } | null;
  homeLocation: { id: string; name: string } | null;
  createdAt: string;
}

export interface CreateMemberInput {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  membershipPlanId: string;
  homeLocationId: string;
}

export interface UpdateMemberInput {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  membershipPlanId?: string;
  homeLocationId?: string;
}

export interface MemberFilters {
  search?: string;
  status?: 'active' | 'inactive';
  locationId?: string;
}

export async function listMembers(filters: MemberFilters): Promise<MemberDto[]> {
  const params = new URLSearchParams();
  if (filters.search) params.set('search', filters.search);
  if (filters.status) params.set('status', filters.status);
  if (filters.locationId) params.set('locationId', filters.locationId);
  const qs = params.toString();
  const { data } = await api.get<MemberDto[]>(`/admin/members${qs ? `?${qs}` : ''}`);
  return data;
}

export async function createMember(input: CreateMemberInput): Promise<MemberDto> {
  const { data } = await api.post<MemberDto>('/admin/members', input);
  return data;
}

export async function updateMember(id: string, input: UpdateMemberInput): Promise<MemberDto> {
  const { data } = await api.patch<MemberDto>(`/admin/members/${id}`, input);
  return data;
}

export async function setMemberStatus(id: string, isActive: boolean): Promise<MemberDto> {
  const { data } = await api.patch<MemberDto>(`/admin/members/${id}/status`, { isActive });
  return data;
}
