import { useEffect, useState } from 'react';
import api from '../../lib/api';

export interface LocationDto {
  id: string;
  name: string;
  address: string;
}

export interface MembershipTypeDto {
  id: string;
  name: string;
  slug: 'virtual' | 'standard' | 'full_day';
  requiresRemoteLockPin: boolean;
}

let cache: {
  locations: LocationDto[];
  membershipTypes: MembershipTypeDto[];
} | null = null;

export function invalidateReferenceData(): void {
  cache = null;
}

export function useReferenceData() {
  const [locations, setLocations] = useState<LocationDto[]>(cache?.locations ?? []);
  const [membershipTypes, setMembershipTypes] = useState<MembershipTypeDto[]>(
    cache?.membershipTypes ?? [],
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
      api.get<MembershipTypeDto[]>('/admin/membership-types'),
    ])
      .then(([locsRes, typesRes]) => {
        if (cancelled) return;
        cache = { locations: locsRes.data, membershipTypes: typesRes.data };
        setLocations(locsRes.data);
        setMembershipTypes(typesRes.data);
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

  return { locations, membershipTypes, isLoading, error };
}
