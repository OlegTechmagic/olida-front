import api from '../../../lib/api';
import { invalidateReferenceData } from '../useReferenceData';

export type PlanBillingInterval = 'monthly' | 'annual';
export type PlanStatus = 'active' | 'inactive';
export type PlanBaseType = 'virtual' | 'standard' | 'full_day';

export interface PlanTemplate {
  id: string;
  name: string;
  baseType: PlanBaseType;
}

export interface PlanMember {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
}

export interface PlanDto {
  id: string;
  name: string;
  template: PlanTemplate;
  price: number;
  billingInterval: PlanBillingInterval;
  credits: number;
  description: string;
  status: PlanStatus;
  memberCount: number;
  members?: PlanMember[];
  createdAt: string;
}

export interface TemplateDto {
  id: string;
  name: string;
  slug: PlanBaseType;
  requiresRemoteLockPin: boolean;
  defaultPrice: number;
  defaultCredits: number;
  defaultBillingInterval: PlanBillingInterval;
}

export interface CreatePlanInput {
  templateId: string;
  name: string;
  price: number;
  billingInterval: PlanBillingInterval;
  credits: number;
  description?: string;
}

export interface UpdatePlanInput {
  name?: string;
  price?: number;
  billingInterval?: PlanBillingInterval;
  credits?: number;
  description?: string;
  status?: PlanStatus;
}

export interface PlanFilters {
  status?: PlanStatus;
  templateId?: string;
}

export async function listPlans(filters: PlanFilters = {}): Promise<PlanDto[]> {
  const params = new URLSearchParams();
  if (filters.status) params.set('status', filters.status);
  if (filters.templateId) params.set('templateId', filters.templateId);
  const qs = params.toString();
  const { data } = await api.get<PlanDto[]>(`/admin/membership-plans${qs ? `?${qs}` : ''}`);
  return data;
}

export async function getPlan(id: string): Promise<PlanDto> {
  const { data } = await api.get<PlanDto>(`/admin/membership-plans/${id}`);
  return data;
}

export async function createPlan(input: CreatePlanInput): Promise<PlanDto> {
  const { data } = await api.post<PlanDto>('/admin/membership-plans', input);
  invalidateReferenceData();
  return data;
}

export async function updatePlan(id: string, input: UpdatePlanInput): Promise<PlanDto> {
  const { data } = await api.patch<PlanDto>(`/admin/membership-plans/${id}`, input);
  invalidateReferenceData();
  return data;
}

export async function listTemplates(): Promise<TemplateDto[]> {
  const { data } = await api.get<TemplateDto[]>('/admin/membership-types');
  return data;
}
