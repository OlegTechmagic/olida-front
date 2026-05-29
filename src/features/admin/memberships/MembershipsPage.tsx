import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search } from 'lucide-react';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../../components/ui/select';
import { Pagination } from '../../../components/ui/pagination';
import { useAuth } from '../../auth/useAuth';
import { MembershipsTable, BASE_TYPE_LABEL } from './MembershipsTable';
import { MembershipsEmptyState } from './MembershipsEmptyState';
import { PlanPanel } from './PlanPanel';
import { BaseTemplatesSection } from './BaseTemplatesSection';
import { listPlans, type PlanDto } from './useMembershipsApi';

const PAGE_SIZE = 10;

type SortKey = 'nameAsc' | 'nameDesc' | 'createdAtDesc';

function sortPlans(list: PlanDto[], key: SortKey): PlanDto[] {
  const sorted = [...list];
  sorted.sort((a, b) => {
    switch (key) {
      case 'nameAsc':
        return a.name.localeCompare(b.name);
      case 'nameDesc':
        return b.name.localeCompare(a.name);
      case 'createdAtDesc':
      default:
        return b.createdAt.localeCompare(a.createdAt);
    }
  });
  return sorted;
}

export default function MembershipsPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const isSuperAdmin = user?.role === 'super_admin';

  const [allPlans, setAllPlans] = useState<PlanDto[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [templateFilter, setTemplateFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [sortKey, setSortKey] = useState<SortKey>('nameAsc');
  const [page, setPage] = useState(1);
  const [panelOpen, setPanelOpen] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchInput.trim().length >= 3 ? searchInput.trim().toLowerCase() : ''), 300);
    return () => clearTimeout(t);
  }, [searchInput]);

  function load() {
    setIsLoading(true);
    setError(null);
    listPlans()
      .then((data) => {
        setAllPlans(data);
        setPage(1);
      })
      .catch((err: unknown) => setError(err instanceof Error ? err.message : 'Failed to load plans'))
      .finally(() => setIsLoading(false));
  }

  useEffect(() => {
    load();
  }, []);

  const templateOptions = useMemo(() => {
    const seen = new Map<string, string>();
    for (const p of allPlans) seen.set(p.template.id, BASE_TYPE_LABEL[p.template.baseType]);
    return Array.from(seen.entries()).map(([id, label]) => ({ id, label }));
  }, [allPlans]);

  const filtered = useMemo(() => {
    return allPlans.filter((p) => {
      if (debouncedSearch && !p.name.toLowerCase().includes(debouncedSearch)) return false;
      if (templateFilter !== 'all' && p.template.id !== templateFilter) return false;
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      return true;
    });
  }, [allPlans, debouncedSearch, templateFilter, statusFilter]);

  const sorted = useMemo(() => sortPlans(filtered, sortKey), [filtered, sortKey]);
  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const pageItems = sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const startIndex = sorted.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const endIndex = Math.min(page * PAGE_SIZE, sorted.length);
  const isFiltered = Boolean(debouncedSearch) || templateFilter !== 'all' || statusFilter !== 'all';

  function clearFilters() {
    setSearchInput('');
    setTemplateFilter('all');
    setStatusFilter('all');
  }

  return (
    <div className="flex flex-col gap-8 p-6">
      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-foreground">Memberships</h1>
          {isSuperAdmin && (
            <Button onClick={() => setPanelOpen(true)}>
              <Plus aria-hidden="true" className="h-4 w-4" />
              Create Plan
            </Button>
          )}
        </div>

        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="relative w-[320px]">
              <Search aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input type="search" value={searchInput} onChange={(e) => setSearchInput(e.target.value)} placeholder="Search" className="pl-9" aria-label="Search plans" />
            </div>
            <Select value={templateFilter} onValueChange={setTemplateFilter}>
              <SelectTrigger className="w-[160px]"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All types</SelectItem>
                {templateOptions.map((t) => (
                  <SelectItem key={t.id} value={t.id}>{t.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as 'all' | 'active' | 'inactive')}>
              <SelectTrigger className="w-[150px]"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Sort by:</span>
            <Select value={sortKey} onValueChange={(v) => setSortKey(v as SortKey)}>
              <SelectTrigger className="w-[180px]"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="nameAsc">Name (A-Z)</SelectItem>
                <SelectItem value="nameDesc">Name (Z-A)</SelectItem>
                <SelectItem value="createdAtDesc">Recently Added</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}

        {isLoading ? (
          <p className="py-12 text-center text-sm text-muted-foreground">Loading…</p>
        ) : sorted.length === 0 ? (
          <MembershipsEmptyState isFiltered={isFiltered} canCreate={isSuperAdmin} onCreate={() => setPanelOpen(true)} onClearFilters={clearFilters} />
        ) : (
          <>
            <MembershipsTable plans={pageItems} onRowClick={(plan) => navigate(`/admin/memberships/${plan.id}`)} />
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Showing {startIndex}-{endIndex} of {sorted.length} plans</span>
              <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
            </div>
          </>
        )}
      </div>

      <BaseTemplatesSection />

      <PlanPanel open={panelOpen} plan={null} onClose={() => setPanelOpen(false)} onSaved={() => { setPanelOpen(false); load(); }} />
    </div>
  );
}
