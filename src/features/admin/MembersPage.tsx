import { useState, useEffect, useRef } from 'react';
import type { MemberDto } from './useMembersApi';
import { listMembers, toggleStatus } from './useMembersApi';
import MemberModal from './MemberModal';

export default function MembersPage() {
  const [members, setMembers] = useState<MemberDto[]>([]);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<MemberDto | null>(null);
  const [pageError, setPageError] = useState('');
  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  function fetchMembers(s: string, r: string, st: string) {
    listMembers({ search: s || undefined, role: r || undefined, status: st || undefined })
      .then(setMembers)
      .catch(() => setPageError('Failed to load members.'));
  }

  useEffect(() => {
    fetchMembers('', '', '');
  }, []);

  function handleSearchChange(value: string) {
    setSearch(value);
    if (searchTimer.current) clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => fetchMembers(value, roleFilter, statusFilter), 300);
  }

  function handleRoleChange(value: string) {
    setRoleFilter(value);
    fetchMembers(search, value, statusFilter);
  }

  function handleStatusChange(value: string) {
    setStatusFilter(value);
    fetchMembers(search, roleFilter, value);
  }

  async function handleToggleStatus(member: MemberDto) {
    try {
      await toggleStatus(member.id, !member.isActive);
      fetchMembers(search, roleFilter, statusFilter);
    } catch {
      setPageError('Failed to update member status.');
    }
  }

  function openCreate() {
    setEditingMember(null);
    setModalOpen(true);
  }

  function openEdit(member: MemberDto) {
    setEditingMember(member);
    setModalOpen(true);
  }

  function handleModalSave() {
    setModalOpen(false);
    fetchMembers(search, roleFilter, statusFilter);
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2 style={{ margin: 0 }}>Members</h2>
        <button onClick={openCreate}>+ Add member</button>
      </div>
      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        <input type="search" placeholder="Search by name or email…" value={search} onChange={(e) => handleSearchChange(e.target.value)} style={{ flex: 1 }} />
        <select value={roleFilter} onChange={(e) => handleRoleChange(e.target.value)}>
          <option value="">All roles</option>
          <option value="member">member</option>
          <option value="region_admin">region_admin</option>
          <option value="super_admin">super_admin</option>
        </select>
        <select value={statusFilter} onChange={(e) => handleStatusChange(e.target.value)}>
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>
      {pageError && <p role="alert" style={{ color: 'red', marginBottom: 12 }}>{pageError}</p>}
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ background: '#f5f5f5' }}>
            <th style={{ padding: '8px 12px', textAlign: 'left', borderBottom: '1px solid #e0e0e0' }}>Name</th>
            <th style={{ padding: '8px 12px', textAlign: 'left', borderBottom: '1px solid #e0e0e0' }}>Email</th>
            <th style={{ padding: '8px 12px', textAlign: 'left', borderBottom: '1px solid #e0e0e0' }}>Role</th>
            <th style={{ padding: '8px 12px', textAlign: 'left', borderBottom: '1px solid #e0e0e0' }}>Status</th>
            <th style={{ padding: '8px 12px', textAlign: 'left', borderBottom: '1px solid #e0e0e0' }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {members.map((m) => (
            <tr key={m.id}>
              <td style={{ padding: '8px 12px', borderBottom: '1px solid #f0f0f0' }}>{m.firstName} {m.lastName}</td>
              <td style={{ padding: '8px 12px', borderBottom: '1px solid #f0f0f0', color: '#666' }}>{m.email}</td>
              <td style={{ padding: '8px 12px', borderBottom: '1px solid #f0f0f0' }}>{m.role}</td>
              <td style={{ padding: '8px 12px', borderBottom: '1px solid #f0f0f0' }}>
                <span style={{ color: m.isActive ? '#2e7d32' : '#c62828' }}>{m.isActive ? 'Active' : 'Inactive'}</span>
              </td>
              <td style={{ padding: '8px 12px', borderBottom: '1px solid #f0f0f0' }}>
                <button onClick={() => openEdit(m)} style={{ marginRight: 8, background: 'none', border: 'none', color: '#1976d2', cursor: 'pointer', padding: 0 }}>Edit</button>
                <button onClick={() => handleToggleStatus(m)} style={{ background: 'none', border: 'none', color: m.isActive ? '#d32f2f' : '#2e7d32', cursor: 'pointer', padding: 0 }}>
                  {m.isActive ? 'Deactivate' : 'Activate'}
                </button>
              </td>
            </tr>
          ))}
          {members.length === 0 && (
            <tr><td colSpan={5} style={{ padding: '24px 12px', textAlign: 'center', color: '#999' }}>No members found.</td></tr>
          )}
        </tbody>
      </table>
      {modalOpen && <MemberModal member={editingMember} onSave={handleModalSave} onClose={() => setModalOpen(false)} />}
    </div>
  );
}
