import api from '../../lib/api';

export interface MemberDto {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: 'member' | 'region_admin' | 'super_admin';
  isActive: boolean;
  createdAt: string;
}

export interface CreateMemberInput {
  firstName: string;
  lastName: string;
  email: string;
  role: MemberDto['role'];
  password: string;
}

export interface UpdateMemberInput {
  firstName?: string;
  lastName?: string;
  email?: string;
  role?: MemberDto['role'];
}

export async function listMembers(
  filters: { search?: string; role?: string; status?: string } = {},
): Promise<MemberDto[]> {
  const params = new URLSearchParams();
  if (filters.search) params.set('search', filters.search);
  if (filters.role) params.set('role', filters.role);
  if (filters.status) params.set('status', filters.status);
  const query = params.toString();
  const { data } = await api.get<MemberDto[]>(`/admin/members${query ? `?${query}` : ''}`);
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

export async function toggleStatus(id: string, isActive: boolean): Promise<MemberDto> {
  const { data } = await api.patch<MemberDto>(`/admin/members/${id}/status`, { isActive });
  return data;
}
