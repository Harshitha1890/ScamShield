import { useState } from 'react';
import { AlertCircle, CheckCircle2, LogOut, Mail, ShieldCheck, User } from 'lucide-react';
import { getUserRecord, updateUserProfile } from '../utils/auth.js';
import { formatDateTime } from '../utils/storage.js';

export default function UserProfile({ session, metrics, onSessionUpdated, onLogout }) {
  const userRecord = getUserRecord(session?.userId);
  const [name, setName] = useState(session?.name || '');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const handleSave = (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    try {
      const updatedSession = updateUserProfile(session.userId, { name });
      onSessionUpdated(updatedSession);
      setNotice('Profile name updated successfully.');
    } catch (err) {
      setError(err.message || 'Unable to update profile.');
    }
  };

  return (
    <div className="stack-lg">
      {notice && (
        <div className="alert alert-success" role="status">
          <CheckCircle2 size={17} style={{ flexShrink: 0, marginTop: '1px' }} />
          <span>{notice}</span>
        </div>
      )}

      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">
              <User size={18} color="#0d9488" />
              <span>User Profile & Account Summary</span>
            </h2>
            <p className="card-subtitle">
              Your scan history and submitted reports are scoped exclusively to this account.
            </p>
          </div>
          <button type="button" className="btn btn-danger-outline btn-sm" onClick={onLogout}>
            <LogOut size={15} />
            <span>Logout</span>
          </button>
        </div>

        <div className="three-col-grid" style={{ marginBottom: '20px' }}>
          <div className="evidence-box">
            <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 600 }}>EMAIL ADDRESS</div>
            <div style={{ fontWeight: 600, marginTop: '3px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Mail size={14} color="#64748b" />
              <span>{session?.email}</span>
            </div>
          </div>

          <div className="evidence-box">
            <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 600 }}>ACCOUNT ROLE</div>
            <div style={{ fontWeight: 600, marginTop: '3px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <ShieldCheck size={14} color="#0d9488" />
              <span>Standard User (role: {session?.role})</span>
            </div>
          </div>

          <div className="evidence-box">
            <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 600 }}>PERSONAL ACTIVITY</div>
            <div style={{ fontWeight: 600, marginTop: '3px' }}>
              {metrics.totalScans} scan(s) · {metrics.totalReports} report(s)
            </div>
          </div>
        </div>

        <form onSubmit={handleSave} className="stack-md" style={{ maxWidth: '460px' }}>
          <div>
            <label htmlFor="profile-name" className="field-label">
              Display Name <span className="required-star">*</span>
            </label>
            <input
              id="profile-name"
              type="text"
              className="input"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError('');
              }}
            />
          </div>

          {error && (
            <div className="alert alert-error" role="alert">
              <AlertCircle size={16} style={{ flexShrink: 0, marginTop: '1px' }} />
              <span>{error}</span>
            </div>
          )}

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <button type="submit" className="btn btn-primary">
              Save Profile Changes
            </button>
            <span style={{ fontSize: '12px', color: '#64748b' }}>
              Member since {formatDateTime(userRecord?.createdAt || session?.loginAt)}
            </span>
          </div>
        </form>
      </section>
    </div>
  );
}
