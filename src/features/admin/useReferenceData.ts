import { useEffect, useState } from 'react';
import api from '../../lib/api';

export interface LocationDto {
  id: string;
  name: string;
  address: string;
}

export interface MembershipPlanOption {
  id: string;
  name: string;
  baseType: 'virtual' | 'standard' | 'full_day';
}

interface PlanApiShape {
  id: string;
  name: string;
  template: { baseType: 'virtual' | 'standard' | 'full_day' };
}

let cache: {
  locations: LocationDto[];
  membershipPlans: MembershipPlanOption[];
} | null = null;

export function invalidateReferenceData(): void {
  cache = null;
}

export function useReferenceData() {
  const [locations, setLocations] = useState<LocationDto[]>(cache?.locations ?? []);
  const [membershipPlans, setMembershipPlans] = useState<MembershipPlanOption[]>(
    cache?.membershipPlans ?? [],
  );
  const [isLoading, setIsLoading] = useState(!cache);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (cache) {
      setIsLoading(false);
      return;
    }
    let cancelled = false;
    Promise.all([
      api.get<LocationDto[]>('/admin/locations'),
      api.get<PlanApiShape[]>('/admin/membership-plans?status=active'),
    ])
      .then(([locsRes, plansRes]) => {
        if (cancelled) return;
        const plans: MembershipPlanOption[] = plansRes.data.map((p) => ({
          id: p.id,
          name: p.name,
          baseType: p.template.baseType,
        }));
        cache = { locations: locsRes.data, membershipPlans: plans };
        setLocations(locsRes.data);
        setMembershipPlans(plans);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : 'Failed to load reference data');
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return { locations, membershipPlans, isLoading, error };
}
