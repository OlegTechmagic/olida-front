import { useEffect, useMemo, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../components/ui/select';
import { Pagination } from '../../components/ui/pagination';
import { MembersTable } from './MembersTable';
import { MembersEmptyState } from './MembersEmptyState';
import { MemberPanel } from './MemberPanel';
import { MemberFiltersPopover } from './MemberFiltersPopover';
import { listMembers, setMemberStatus, type MemberDto } from './useMembersApi';

const PAGE_SIZE = 10;

type SortKey = 'lastNameAsc' | 'lastNameDesc' | 'emailAsc' | 'createdAtDesc';

function sortMembers(list: MemberDto[], key: SortKey): MemberDto[] {
  const sorted = [...list];
  sorted.sort((a, b) => {
    switch (key) {
      case 'lastNameAsc':
        return a.lastName.localeCompare(b.lastName);
      case 'lastNameDesc':
        return b.lastName.localeCompare(a.lastName);
      case 'emailAsc':
        return a.email.localeCompare(b.email);
      case 'createdAtDesc':
      default:
        return b.createdAt.localeCompare(a.createdAt);
    }
  });
  return sorted;
}

export default function MembersPage() {
  const [allMembers, setAllMembers] = useState<MemberDto[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [locationFilter, setLocationFilter] = useState<string | null>(null);
  const [sortKey, setSortKey] = useState<SortKey>('lastNameAsc');
  const [page, setPage] = useState(1);

  const [panelOpen, setPanelOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<MemberDto | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchInput.trim().length >= 3 ? searchInput.trim() : ''), 300);
    return () => clearTimeout(t);
  }, [searchInput]);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);
    listMembers({
      search: debouncedSearch || undefined,
      status: statusFilter === 'all' ? undefined : statusFilter,
      locationId: locationFilter ?? undefined,
    })
      .then((data) => {
        if (cancelled) return;
        setAllMembers(data);
        setPage(1);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : 'Failed to load members');
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [debouncedSearch, statusFilter, locationFilter]);

  const sorted = useMemo(() => sortMembers(allMembers, sortKey), [allMembers, sortKey]);
  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const pageMembers = sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const startIndex = sorted.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const endIndex = Math.min(page * PAGE_SIZE, sorted.length);

  const isFiltered = Boolean(debouncedSearch) || statusFilter !== 'all' || locationFilter !== null;

  function openAddPanel() {
    setEditingMember(null);
    setPanelOpen(true);
  }

  function openEditPanel(member: MemberDto) {
    setEditingMember(member);
    setPanelOpen(true);
  }

  async function handleToggleStatus(member: MemberDto) {
    try {
      await setMemberStatus(member.id, !member.isActive);
      setAllMembers((list) =>
        list.map((m) => (m.id === member.id ? { ...m, isActive: !member.isActive } : m)),
      );
    } catch {
      setError('Could not update status. Please retry.');
    }
  }

  function handleSaved() {
    setPanelOpen(false);
    setEditingMember(null);
    setIsLoading(true);
    listMembers({
      search: debouncedSearch || undefined,
      status: statusFilter === 'all' ? undefined : statusFilter,
      locationId: locationFilter ?? undefined,
    })
      .then(setAllMembers)
      .finally(() => setIsLoading(false));
  }

  function clearFilters() {
    setSearchInput('');
    setStatusFilter('all');
    setLocationFilter(null);
  }

  return (
    <div className="flex flex-col gap-6 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">Members</h1>
        <Button onClick={openAddPanel}>
          <Plus aria-hidden="true" className="h-4 w-4" />
          Add Member
        </Button>
      </div>

      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="relative w-[320px]">
            <Search aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search"
              className="pl-9"
              aria-label="Search members"
            />
          </div>
          <MemberFiltersPopover
            statusFilter={statusFilter}
            locationFilter={locationFilter}
            onStatusChange={setStatusFilter}
            onLocationChange={setLocationFilter}
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Sort by:</span>
          <Select value={sortKey} onValueChange={(v) => setSortKey(v as SortKey)}>
            <SelectTrigger className="w-[180px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="lastNameAsc">Last Name (A-Z)</SelectItem>
              <SelectItem value="lastNameDesc">Last Name (Z-A)</SelectItem>
              <SelectItem value="emailAsc">Email (A-Z)</SelectItem>
              <SelectItem value="createdAtDesc">Recently Added</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}

      {isLoading ? (
        <p className="py-12 text-center text-sm text-muted-foreground">Loading…</p>
      ) : sorted.length === 0 ? (
        <MembersEmptyState isFiltered={isFiltered} onAddMember={openAddPanel} onClearFilters={clearFilters} />
      ) : (
        <>
          <MembersTable
            members={pageMembers}
            onEdit={openEditPanel}
            onToggleStatus={handleToggleStatus}
          />

          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">
              Showing {startIndex}-{endIndex} of {sorted.length} members
            </span>
            <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
          </div>
        </>
      )}

      <MemberPanel
        open={panelOpen}
        member={editingMember}
        onClose={() => setPanelOpen(false)}
        onSaved={handleSaved}
      />
    </div>
  );
}
