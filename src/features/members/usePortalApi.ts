import api from '../../lib/api';

export type PlanBaseType = 'virtual' | 'standard' | 'full_day';

export interface MemberProfile {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  membershipPlan: {
    id: string;
    name: string;
    baseType: PlanBaseType;
    price: number;
    billingInterval: 'monthly' | 'annual';
    credits: number;
    status: 'active' | 'inactive';
  } | null;
  homeLocation: { id: string; name: string; address: string } | null;
  createdAt: string;
}

export async function getMyProfile(): Promise<MemberProfile> {
  const { data } = await api.get<MemberProfile>('/portal/me');
  return data;
}

export async function updateMyPhone(phone: string): Promise<MemberProfile> {
  const { data } = await api.patch<MemberProfile>('/portal/me', { phone });
  return data;
}

export async function changePassword(currentPassword: string, newPassword: string): Promise<void> {
  await api.post('/auth/change-password', { currentPassword, newPassword });
}
