import { useState, useEffect } from 'react';
import type { FormEvent } from 'react';
import type { MemberDto } from './useMembersApi';
import { createMember, updateMember } from './useMembersApi';

interface Props {
  member: MemberDto | null; // null = create mode
  onSave: () => void;
  onClose: () => void;
}

export default function MemberModal({ member, onSave, onClose }: Props) {
  const [firstName, setFirstName] = useState(member?.firstName ?? '');
  const [lastName, setLastName] = useState(member?.lastName ?? '');
  const [email, setEmail] = useState(member?.email ?? '');
  const [role, setRole] = useState<MemberDto['role']>(member?.role ?? 'member');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setFirstName(member?.firstName ?? '');
    setLastName(member?.lastName ?? '');
    setEmail(member?.email ?? '');
    setRole(member?.role ?? 'member');
    setPassword('');
    setError('');
  }, [member]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      if (member) {
        await updateMember(member.id, { firstName, lastName, email, role });
      } else {
        await createMember({ firstName, lastName, email, role, password });
      }
      onSave();
    } catch (err: unknown) {
      const status = (err as { response?: { status?: number } })?.response?.status;
      setError(status === 409 ? 'Email already in use.' : 'Something went wrong. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100,
    }}>
      <div style={{ background: '#fff', borderRadius: 8, padding: 24, width: 400, boxShadow: '0 4px 24px rgba(0,0,0,0.15)' }}>
        <h2 style={{ margin: '0 0 16px' }}>{member ? 'Edit Member' : 'Add Member'}</h2>
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
            <div style={{ flex: 1 }}>
              <label htmlFor="firstName" style={{ display: 'block', fontSize: 13, marginBottom: 4 }}>First name</label>
              <input id="firstName" value={firstName} onChange={(e) => setFirstName(e.target.value)} required style={{ width: '100%', boxSizing: 'border-box' }} />
            </div>
            <div style={{ flex: 1 }}>
              <label htmlFor="lastName" style={{ display: 'block', fontSize: 13, marginBottom: 4 }}>Last name</label>
              <input id="lastName" value={lastName} onChange={(e) => setLastName(e.target.value)} required style={{ width: '100%', boxSizing: 'border-box' }} />
            </div>
          </div>
          <div style={{ marginBottom: 12 }}>
            <label htmlFor="modal-email" style={{ display: 'block', fontSize: 13, marginBottom: 4 }}>Email</label>
            <input id="modal-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required style={{ width: '100%', boxSizing: 'border-box' }} />
          </div>
          <div style={{ marginBottom: 12 }}>
            <label htmlFor="modal-role" style={{ display: 'block', fontSize: 13, marginBottom: 4 }}>Role</label>
            <select id="modal-role" value={role} onChange={(e) => setRole(e.target.value as MemberDto['role'])} style={{ width: '100%', boxSizing: 'border-box', padding: '6px 10px', border: '1px solid #ccc', borderRadius: 4 }}>
              <option value="member">member</option>
              <option value="region_admin">region_admin</option>
              <option value="super_admin">super_admin</option>
            </select>
          </div>
          {!member && (
            <div style={{ marginBottom: 12 }}>
              <label htmlFor="modal-password" style={{ display: 'block', fontSize: 13, marginBottom: 4 }}>Password (min 8 characters)</label>
              <input id="modal-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} style={{ width: '100%', boxSizing: 'border-box' }} />
            </div>
          )}
          {error && <p role="alert" style={{ color: 'red', margin: '0 0 12px', fontSize: 13 }}>{error}</p>}
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <button type="button" onClick={onClose} disabled={isSubmitting}>Cancel</button>
            <button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Saving…' : 'Save'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
