import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import {
  UserCircleIcon,
  BuildingOfficeIcon,
  KeyIcon,
} from '@heroicons/react/24/outline';

/* ═══════════════════════════════════════════════════════════════
   DESIGN TOKENS  — synced from Figma node 27:2313 (latest)
   ═══════════════════════════════════════════════════════════════

   ★ CHANGED in latest Figma update:
     Header gradient: indigo → red
       OLD: linear-gradient(90deg, #6366f1 → #3f3fc8)
       NEW: linear-gradient(90deg, #f16365 → #c83f41)
            + rgba(232,0,0,0.20) overlay (Figma fill[1])

   Everything else is unchanged.
   ═══════════════════════════════════════════════════════════════ */

const TABS = [
  { id: 'profile',  label: 'Profile',  Icon: UserCircleIcon },
  { id: 'company',  label: 'Company',  Icon: BuildingOfficeIcon },
  { id: 'security', label: 'Security', Icon: KeyIcon },
];

const inputBase = {
  width: '100%',
  height: 40,
  padding: '0 12px',
  boxSizing: 'border-box',
  borderRadius: 8,
  border: '1px solid #e5e7eb',
  fontSize: 14,
  fontFamily: 'Inter, sans-serif',
  outline: 'none',
  transition: 'border-color .15s, box-shadow .15s',
};

const Profile = () => {
  const { user, updateProfile } = useAuth();
  const [loading,   setLoading]   = useState(false);
  const [activeTab, setActiveTab] = useState('profile');
  const [form,      setForm]      = useState({
    name:           user?.name           || '',
    companyName:    user?.companyName    || '',
    companyAddress: user?.companyAddress || '',
    companyPhone:   user?.companyPhone   || '',
    companyEmail:   user?.companyEmail   || '',
  });
  const [passwords, setPasswords] = useState({ password: '', confirmPassword: '' });

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await updateProfile(form);
      toast.success('Profile updated successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally { setLoading(false); }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (passwords.password !== passwords.confirmPassword) {
      toast.error('Passwords do not match'); return;
    }
    setLoading(true);
    try {
      await updateProfile({ password: passwords.password });
      toast.success('Password updated!');
      setPasswords({ password: '', confirmPassword: '' });
    } catch { toast.error('Failed to update password'); }
    finally { setLoading(false); }
  };

  const initial = user?.name?.charAt(0).toUpperCase() ?? '?';

  return (
    <>
      <style>{`
        .pf-input:focus {
          border-color: #6366f1 !important;
          box-shadow: 0 0 0 3px rgba(99,102,241,.15) !important;
        }
        .pf-input:disabled { cursor: not-allowed; }
        .pf-tab-btn:hover:not(.pf-tab-active) span { color: #374151; }
        .pf-save-btn:not(:disabled):hover { opacity: .92; }
        .pf-save-btn:not(:disabled):active { transform: scale(.98); }
      `}</style>

      <div style={s.page}>

        <div>
          <h1 style={s.pageTitle}>My Profile</h1>
          <p style={s.pageSubtitle}>Manage your account settings</p>
        </div>

        <div style={s.card}>

          {/* ── CARD HEADER (red gradient) ─────────────────────────
              Figma node 27:2429 fills:
                [0] GRADIENT_LINEAR  rgba(241,99,101,1) → rgba(200,63,65,1)
                [1] SOLID            rgba(232,0,0,0.20) overlay tint
          */}
          <div style={s.cardHeader}>
            {/* Overlay tint — Figma fill[1]: rgba(232,0,0,0.20) */}
            <div style={s.cardHeaderOverlay} />

            <div style={s.avatar}>
              <span style={s.avatarLetter}>{initial}</span>
            </div>

            <div style={s.headerInfo}>
              <h2 style={s.headerName}>{user?.name}</h2>
              {/* rgba(199,210,254) — indigo-200, unchanged */}
              <p style={s.headerEmail}>{user?.email}</p>
              <span style={s.roleBadge}>{user?.role}</span>
            </div>
          </div>

          {/* ── TAB BAR (unchanged) ── */}
          <div style={s.tabBar}>
            {TABS.map(({ id, label, Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  className={`pf-tab-btn${active ? ' pf-tab-active' : ''}`}
                  onClick={() => setActiveTab(id)}
                  style={{
                    ...s.tabBtn,
                    background:   active ? '#eef2ff' : 'transparent',
                    borderBottom: active ? '2px solid #6366f1' : '2px solid transparent',
                  }}
                >
                  <Icon style={{ width: 16, height: 16, flexShrink: 0,
                    color: active ? '#6366f1' : '#9ca3af' }} />
                  <span style={{ ...s.tabLabel,
                    color:      active ? '#6366f1' : '#6b7280',
                    fontWeight: active ? 600 : 500 }}>
                    {label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* ── FORM BODY (unchanged) ── */}
          <div style={s.formBody}>

            {activeTab === 'profile' && (
              <form onSubmit={handleProfileSubmit} style={s.form}>
                <Field label="Full Name">
                  <input className="pf-input" style={inputBase}
                    value={form.name}
                    onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                    required placeholder="Your name" />
                </Field>

                <Field label="Email">
                  <input className="pf-input"
                    style={{ ...inputBase, background: '#f9fafb', color: '#9ca3af' }}
                    value={user?.email ?? ''} disabled />
                  <p style={s.hint}>Email cannot be changed</p>
                </Field>

                <Field label="Role">
                  <input className="pf-input"
                    style={{ ...inputBase, background: '#f9fafb', color: '#9ca3af',
                      textTransform: 'capitalize' }}
                    value={user?.role ?? ''} disabled />
                </Field>

                <SaveBtn loading={loading} label="Save Changes" />
              </form>
            )}

            {activeTab === 'company' && (
              <form onSubmit={handleProfileSubmit} style={s.form}>
                <Field label="Company Name">
                  <input className="pf-input" style={inputBase}
                    value={form.companyName}
                    onChange={e => setForm(p => ({ ...p, companyName: e.target.value }))}
                    placeholder="Acme Corporation" />
                </Field>
                <Field label="Company Email">
                  <input className="pf-input" style={inputBase} type="email"
                    value={form.companyEmail}
                    onChange={e => setForm(p => ({ ...p, companyEmail: e.target.value }))}
                    placeholder="info@company.com" />
                </Field>
                <Field label="Company Phone">
                  <input className="pf-input" style={inputBase}
                    value={form.companyPhone}
                    onChange={e => setForm(p => ({ ...p, companyPhone: e.target.value }))}
                    placeholder="+1 555 000 0000" />
                </Field>
                <Field label="Company Address">
                  <textarea className="pf-input"
                    style={{ ...inputBase, height: 'auto', padding: '10px 12px',
                      resize: 'none', lineHeight: 1.5 }}
                    rows={3}
                    value={form.companyAddress}
                    onChange={e => setForm(p => ({ ...p, companyAddress: e.target.value }))}
                    placeholder="123 Business Ave, City, State 12345" />
                </Field>
                <div style={s.infoBanner}>
                  <span style={{ fontSize: 14 }}>ℹ️</span>
                  <p style={s.infoBannerText}>
                    Place your logo at{' '}
                    <code style={s.inlineCode}>public/assets/logo.png</code>{' '}
                    to use it on invoices.
                  </p>
                </div>
                <SaveBtn loading={loading} label="Save Company Info" />
              </form>
            )}

            {activeTab === 'security' && (
              <form onSubmit={handlePasswordSubmit} style={s.form}>
                <Field label="New Password">
                  <input className="pf-input" style={inputBase} type="password"
                    value={passwords.password}
                    onChange={e => setPasswords(p => ({ ...p, password: e.target.value }))}
                    required minLength={6} placeholder="At least 6 characters" />
                </Field>
                <Field label="Confirm Password">
                  <input className="pf-input" style={inputBase} type="password"
                    value={passwords.confirmPassword}
                    onChange={e => setPasswords(p => ({ ...p, confirmPassword: e.target.value }))}
                    required placeholder="Repeat new password" />
                </Field>
                <SaveBtn loading={loading} label="Update Password" />
              </form>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

const Field = ({ label, children }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
    <label style={s.fieldLabel}>{label}</label>
    {children}
  </div>
);

const SaveBtn = ({ loading, label }) => (
  <button
    type="submit"
    disabled={loading}
    className="pf-save-btn"
    style={{ ...s.saveBtn, opacity: loading ? .65 : 1, cursor: loading ? 'not-allowed' : 'pointer' }}
  >
    {loading ? 'Saving…' : label}
  </button>
);

/* ═══════════════════════════════════════════════════════════════
   STYLES
   ═══════════════════════════════════════════════════════════════ */
const s = {

  page: {
    width: '100%',
    padding: '24px 16px',
    display: 'flex',
    flexDirection: 'column',
    gap: 24,
  },

  pageTitle: {
    margin: 0, fontSize: 22,
    fontFamily: 'Inter, sans-serif', fontWeight: 700,
    color: '#111827', letterSpacing: '-0.2px',
  },

  pageSubtitle: {
    margin: '4px 0 0', fontSize: 14,
    fontFamily: 'Inter, sans-serif', fontWeight: 400, color: '#6b7280',
  },

  card: {
    background: '#ffffff',
    borderRadius: 12,
    boxShadow: '0 4px 24px rgba(0,0,0,0.08)',
    overflow: 'hidden',
  },

  /* ★ UPDATED — Figma fill[0]: rgba(241,99,101) → rgba(200,63,65) */
  cardHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: 20,
    padding: '16px 24px',
    height: 112,
    boxSizing: 'border-box',
    background: 'linear-gradient(90deg, rgba(241,99,101,1) 0%, rgba(200,63,65,1) 100%)',
    position: 'relative',
  },

  /* ★ UPDATED — Figma fill[1]: rgba(232,0,0,0.20) overlay */
  cardHeaderOverlay: {
    position: 'absolute',
    inset: 0,
    background: 'rgba(232,0,0,0.20)',
    pointerEvents: 'none',
  },

  avatar: {
    width: 80, height: 80, borderRadius: 16,
    background: 'rgba(255,255,255,0.20)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    flexShrink: 0, position: 'relative', zIndex: 1,
  },

  avatarLetter: {
    fontSize: 28, fontFamily: 'Inter, sans-serif',
    fontWeight: 900, color: '#ffffff', lineHeight: 1,
  },

  headerInfo: {
    display: 'flex', flexDirection: 'column', gap: 4,
    position: 'relative', zIndex: 1,
  },

  headerName: {
    margin: 0, fontSize: 18,
    fontFamily: 'Inter, sans-serif', fontWeight: 700, color: '#ffffff',
  },

  /* rgba(199,210,254) — indigo-200, still legible on red bg */
  headerEmail: {
    margin: 0, fontSize: 13,
    fontFamily: 'Inter, sans-serif', color: 'rgba(199,210,254,1)',
  },

  roleBadge: {
    display: 'inline-block', padding: '2px 10px', borderRadius: 999,
    background: 'rgba(255,255,255,0.20)', color: '#ffffff',
    fontSize: 11, fontFamily: 'Inter, sans-serif', fontWeight: 600,
    textTransform: 'capitalize', alignSelf: 'flex-start',
  },

  /* Tab bar & tabs — unchanged */
  tabBar: {
    display: 'flex',
    borderBottom: '1px solid #f3f4f6',
  },

  tabBtn: {
    display: 'flex', alignItems: 'center', gap: 6,
    padding: '12px 20px', height: 44,
    border: 'none', borderBottom: '2px solid transparent',
    cursor: 'pointer',
    transition: 'background .15s, color .15s, border-color .15s',
    whiteSpace: 'nowrap', boxSizing: 'border-box',
  },

  tabLabel: {
    fontSize: 13, fontFamily: 'Inter, sans-serif',
    transition: 'color .15s',
  },

  formBody: { padding: 24 },
  form: { display: 'flex', flexDirection: 'column', gap: 16 },

  fieldLabel: {
    fontSize: 12, fontFamily: 'Inter, sans-serif',
    fontWeight: 500, color: '#374151',
  },

  hint: {
    margin: '4px 0 0', fontSize: 11,
    fontFamily: 'Inter, sans-serif', color: '#9ca3af',
  },

  infoBanner: {
    display: 'flex', alignItems: 'flex-start', gap: 8,
    padding: 12, borderRadius: 12, background: '#eff6ff',
  },

  infoBannerText: {
    margin: 0, fontSize: 11,
    fontFamily: 'Inter, sans-serif', color: '#1d4ed8', lineHeight: 1.5,
  },

  inlineCode: {
    padding: '0 4px', borderRadius: 4,
    background: '#dbeafe', fontSize: 11, fontFamily: 'monospace',
  },

  /* Save button — indigo-600, unchanged in Figma */
  saveBtn: {
    alignSelf: 'flex-start', padding: '0 20px', height: 40,
    borderRadius: 8, border: 'none',
    background: '#6366f1', color: '#ffffff',
    fontSize: 14, fontFamily: 'Inter, sans-serif', fontWeight: 600,
    boxShadow: '0 2px 8px rgba(99,102,241,0.30)',
    transition: 'opacity .15s, transform .1s',
  },
};

export default Profile;