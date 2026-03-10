import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

/* ─── Logo icon — exact SVG exported from Figma node 27:1652 ────────────── */
const LogoIcon = () => (
  <svg width="42" height="42" viewBox="16 12 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M37.402 38.0268C37.2725 39.9541 39.4647 41.6738 36.5713 41.4789C33.678 41.2841 27.4293 38.5238 27.5087 37.3606C27.588 36.1974 31.8347 34.1441 34.728 34.3389C37.6213 34.5326 37.5327 36.0983 37.402 38.0268ZM60.8777 56.7506C60.6522 56.7206 60.4229 56.7592 60.2197 56.8614C57.5072 57.1321 56.4572 54.6623 56.4572 54.6623C55.945 54.2703 55.3127 52.3184 54.6033 53.2448L54.8215 54.8804C55.0397 56.5161 57.8198 58.6418 57.8198 58.6418L56.4023 60.4956C56.3093 60.6173 56.2411 60.7562 56.2017 60.9043C56.1623 61.0523 56.1524 61.2067 56.1727 61.3586C56.1929 61.5105 56.2429 61.6569 56.3197 61.7895C56.3966 61.9221 56.4988 62.0382 56.6205 62.1313C56.7422 62.2243 56.8811 62.2925 57.0292 62.3319C57.1772 62.3713 57.3316 62.3812 57.4835 62.3609C57.6354 62.3407 57.7818 62.2907 57.9144 62.2139C58.047 62.137 58.1631 62.0348 58.2562 61.9131L59.0413 60.8864L58.9958 61.1769C58.9473 61.4826 59.0221 61.7951 59.2039 62.0456C59.3857 62.2962 59.6596 62.4642 59.9653 62.5128C60.271 62.5614 60.5835 62.4865 60.834 62.3047C61.0846 62.1229 61.2526 61.849 61.3012 61.5433L61.8495 58.0864C61.8972 57.7805 61.8217 57.4681 61.6396 57.2178C61.4574 56.9674 61.1834 56.7994 60.8777 56.7506ZM53.5533 57.4774C53.3336 57.4193 53.1016 57.4266 52.886 57.4984C50.1618 57.4028 49.4513 54.8151 49.4513 54.8151C48.9963 54.3578 48.6312 52.3383 47.804 53.1619L47.8005 54.8116C47.797 56.4613 50.268 58.9404 50.268 58.9404L48.6148 60.5878C48.5063 60.6959 48.4201 60.8243 48.3612 60.9657C48.3022 61.1071 48.2718 61.2587 48.2714 61.4119C48.2711 61.5651 48.301 61.7168 48.3593 61.8585C48.4176 62.0001 48.5032 62.1289 48.6113 62.2374C48.7194 62.346 48.8478 62.4322 48.9892 62.4911C49.1306 62.55 49.2823 62.5805 49.4354 62.5808C49.5886 62.5812 49.7404 62.5513 49.882 62.493C50.0237 62.4347 50.1525 62.349 50.261 62.2409L51.1768 61.3286L51.0917 61.6109C51.0026 61.9074 51.0348 62.227 51.1814 62.4997C51.328 62.7723 51.5769 62.9755 51.8733 63.0646C52.1698 63.1537 52.4894 63.1214 52.7621 62.9748C53.0347 62.8282 53.2379 62.5794 53.327 62.2829L54.3327 58.9311C54.3775 58.7845 54.3929 58.6305 54.378 58.4779C54.3631 58.3253 54.3181 58.1771 54.2456 58.042C54.1732 57.9069 54.0747 57.7874 53.9559 57.6905C53.8371 57.5936 53.7003 57.5212 53.5533 57.4774Z" fill="#FFAC33"/>
    <path d="M67.8438 30.8505C67.397 30.6522 66.9595 30.784 66.6188 31.1352C66.5558 31.2005 61.6897 38.4922 49.6648 36.9032C49.2682 36.8507 53.327 50.8659 53.397 50.8589C53.5417 50.8425 56.9787 50.4295 60.5603 47.8804C63.848 45.5412 67.8917 40.8909 68.4902 32.016C68.5228 31.5284 68.2907 31.05 67.8438 30.8505Z" fill="#DD2E44"/>
    <path d="M67.2232 47.626C66.9852 47.234 66.5348 46.9727 66.081 47.0765C64.5725 47.4207 62.3512 47.71 60.796 47.605C53.3795 47.1057 49.8748 42.7878 49.8387 42.7517C49.5178 42.4227 50.3823 56.229 50.7907 56.257C61.517 56.9803 66.963 49.2255 67.1905 48.8953C67.4495 48.515 67.4623 48.0192 67.2232 47.626Z" fill="#DD2E44"/>
    <path d="M55.6837 45.1854C55.2508 51.6137 57.219 56.6899 50.7907 56.2559C44.3623 55.8219 38.9548 50.5159 39.3877 44.0864C39.8205 37.6569 56.1177 38.757 55.6837 45.1854Z" fill="#DD2E44"/>
    <path d="M54.1332 37.4806C53.7213 43.5881 49.5575 48.2805 43.4512 47.8686C37.3437 47.4568 32.726 42.173 33.1378 36.0655C33.5497 29.958 38.7752 26.2141 44.8827 26.626C49.5505 26.9398 54.496 32.0895 54.1332 37.4806Z" fill="#DD2E44"/>
    <path d="M39.4483 35.8205C40.737 35.8205 41.7817 34.7758 41.7817 33.4872C41.7817 32.1985 40.737 31.1538 39.4483 31.1538C38.1597 31.1538 37.115 32.1985 37.115 33.4872C37.115 34.7758 38.1597 35.8205 39.4483 35.8205Z" fill="#292F33"/>
    <path d="M48.2088 42.4192C48.2088 42.4192 57.1105 49.0085 62.6603 37.217C63.1223 36.2347 64.6262 38.1422 62.7758 42.0727C60.9255 46.0032 53.2383 49.586 48.7292 43.8647C47.7783 42.6572 48.2088 42.4192 48.2088 42.4192Z" fill="#A0041E"/>
    <path d="M44.8815 26.6249C44.8815 26.6249 52.1685 26.9212 53.9792 26.0684C55.7898 25.2155 54.1378 29.489 50.1735 30.4889C46.2092 31.4887 44.8815 26.6249 44.8815 26.6249Z" fill="#DD2E44"/>
    <path d="M47.3327 29.7527C47.3327 29.7527 52.5838 29.9113 54.3957 29.0597C56.2075 28.208 54.5543 32.4803 50.59 33.4802C46.6257 34.48 47.3327 29.7527 47.3327 29.7527Z" fill="#DD2E44"/>
  </svg>
);

/* ─── Eye icon ───────────────────────────────────────────────────────────── */
const EyeIcon = ({ open }) => (
  <svg width="20" height="14" viewBox="0 0 20 14" fill="none">
    <ellipse cx="10" cy="7" rx="9" ry="6" stroke="rgba(255,255,255,0.55)" strokeWidth="1.5" />
    <circle cx="10" cy="7" r="3" fill="rgba(255,255,255,0.55)" />
    {!open && (
      <line x1="2" y1="1" x2="18" y2="13" stroke="rgba(255,255,255,0.55)" strokeWidth="1.5" strokeLinecap="round" />
    )}
  </svg>
);

/* ─── Spinner ────────────────────────────────────────────────────────────── */
const Spinner = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
    style={{ animation: 'loginSpin 0.75s linear infinite' }}>
    <circle cx="12" cy="12" r="10" stroke="rgba(31,56,153,0.25)" strokeWidth="4" />
    <path d="M4 12a8 8 0 018-8" stroke="rgb(31,56,153)" strokeWidth="4" strokeLinecap="round" />
  </svg>
);

/* ─── Field wrapper ──────────────────────────────────────────────────────── */
const Field = ({ label, children }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
    <label style={s.label}>{label}</label>
    {children}
  </div>
);

/* ═══════════════════════════════════════════════════════════════════════════
   LOGIN
   ═══════════════════════════════════════════════════════════════════════════ */
const Login = () => {
  const [isLogin, setIsLogin]       = useState(true);
  const [showPwd, setShowPwd]       = useState(false);
  const [loading, setLoading]       = useState(false);
  const [formData, setFormData]     = useState({
    name: '', email: '', password: '', companyName: '', role: 'user',
  });

  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) =>
    setFormData((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isLogin) {
        const user = await login(formData.email, formData.password);
        toast.success(`Welcome back, ${user.name}!`);
        navigate('/dashboard');
      } else {
        const user = await register(formData);
        toast.success(`Account created! Welcome, ${user.name}!`);
        navigate('/dashboard');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{`
        @keyframes loginSpin { to { transform: rotate(360deg); } }
        .login-input::placeholder { color: rgba(255,255,255,0.32) !important; }
        .login-input:focus { outline: none; box-shadow: 0 0 0 2px rgba(255,255,255,0.28); }
        .login-select option { color: #111; background: #fff; }
        .login-submit:not(:disabled):hover { opacity: 0.92; }
        .login-submit:not(:disabled):active { transform: scale(0.98); }
        .login-toggle-btn:active { transform: scale(0.97); }
      `}</style>

      <div style={s.screen}>
        {/* Blobs */}
        <div style={s.blobTR} />
        <div style={s.blobBL} />

        {/* Logo */}
        <div style={s.logoBox}>
          <LogoIcon />
        </div>

        {/* Heading */}
        <h1 style={s.title}>Operations</h1>
        <p style={s.subtitle}>Professional Invoice Management</p>

        {/* ── Card ── */}
        <div style={s.card}>

          {/* Toggle */}
          <div style={s.toggleTrack}>
            {['Sign In', 'Sign Up'].map((label) => {
              const active = label === 'Sign In' ? isLogin : !isLogin;
              return (
                <button
                  key={label}
                  type="button"
                  className="login-toggle-btn"
                  onClick={() => setIsLogin(label === 'Sign In')}
                  style={{ ...s.toggleBtn, ...(active ? s.toggleBtnOn : {}) }}
                >
                  <span style={active ? s.toggleLblOn : s.toggleLblOff}>{label}</span>
                </button>
              );
            })}
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} style={s.form}>

            {!isLogin && (
              <>
                <Field label="Full Name">
                  <input className="login-input" type="text" name="name"
                    value={formData.name} onChange={handleChange}
                    required placeholder="John Doe" style={s.input} />
                </Field>
                <Field label="Company Name">
                  <input className="login-input" type="text" name="companyName"
                    value={formData.companyName} onChange={handleChange}
                    placeholder="Your Company Ltd." style={s.input} />
                </Field>
              </>
            )}

            <Field label="Email Address">
              <input className="login-input" type="email" name="email"
                value={formData.email} onChange={handleChange}
                required placeholder="you@company.com" style={s.input} />
            </Field>

            <Field label="Password">
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <input className="login-input"
                  type={showPwd ? 'text' : 'password'}
                  name="password" value={formData.password}
                  onChange={handleChange} required minLength={6}
                  placeholder="••••••••"
                  style={{ ...s.input, paddingRight: 48 }} />
                <button type="button" onClick={() => setShowPwd((v) => !v)} style={s.eyeBtn}
                  aria-label="Toggle password visibility">
                  <EyeIcon open={showPwd} />
                </button>
              </div>
            </Field>

            {!isLogin && (
              <Field label="Account Type">
                <select className="login-select login-input" name="role"
                  value={formData.role} onChange={handleChange}
                  style={{ ...s.input, color: '#fff' }}>
                  <option value="user">Regular User</option>
                  <option value="admin">Administrator</option>
                </select>
              </Field>
            )}

            <button type="submit" disabled={loading} className="login-submit"
              style={{ ...s.submitBtn, opacity: loading ? 0.65 : 1,
                cursor: loading ? 'not-allowed' : 'pointer' }}>
              {loading
                ? <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                    <Spinner />{isLogin ? 'Signing In…' : 'Creating Account…'}
                  </span>
                : isLogin ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          {/* Divider */}
          <div style={s.divider} />

          {/* Demo credentials */}
          <div style={s.demoBox}>
            <p style={{ ...s.demoTxt, color: 'rgba(255,255,255,0.48)', marginBottom: 6 }}>
              Demo Credentials
            </p>
            <p style={{ ...s.demoTxt, color: 'rgba(255,255,255,0.75)' }}>
              Admin: admin@demo.com / admin123
            </p>
            <p style={{ ...s.demoTxt, color: 'rgba(255,255,255,0.75)', marginTop: 4 }}>
              User: user@demo.com / user123
            </p>
          </div>

        </div>{/* /card */}
      </div>
    </>
  );
};

/* ═══════════════════════════════════════════════════════════════════════════
   STYLES  — all values are token-accurate from Figma node tree
   ═══════════════════════════════════════════════════════════════════════════ */
const s = {
  /* Screen
     Gradient stops from Figma gradientStops:
       pos 0.0 → rgba(71,54,10)   deep olive/brown
       pos 0.5 → rgba(88,92,15)   warm olive-green
       pos 1.0 → rgba(22,61,10)   dark forest green
     gradientTransform matrix → ~138deg                                    */
  screen: {
    position: 'relative',
    minHeight: '100vh',
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    paddingTop: 76,
    paddingBottom: 48,
    background: 'linear-gradient(138deg, rgba(71,54,10,1) 0%, rgba(88,92,15,1) 50%, rgba(22,61,10,1) 100%)',
    overflow: 'hidden',
    boxSizing: 'border-box',
  },

  /* Blobs — Figma: two 320×320 ellipses, blur radius 70              */
  blobTR: {
    position: 'absolute', top: -120, right: -80,
    width: 320, height: 320, borderRadius: '50%',
    background: 'rgba(71,107,242,0.18)',      // Figma: rgba(71,107,242,0.18)
    filter: 'blur(70px)', pointerEvents: 'none',
  },
  blobBL: {
    position: 'absolute', bottom: -120, left: -100,
    width: 320, height: 320, borderRadius: '50%',
    background: 'rgba(38,89,242,0.15)',       // Figma: rgba(38,89,242,0.15)
    filter: 'blur(70px)', pointerEvents: 'none',
  },

  /* Logo box — 64×64, radius 18, white/12 fill, white/20 border, shadow y4 r16 */
  logoBox: {
    width: 64, height: 64, borderRadius: 18,
    background: 'rgba(255,255,255,0.12)',
    border: '1px solid rgba(255,255,255,0.20)',
    boxShadow: '0 4px 16px rgba(0,0,0,0.20)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    marginBottom: 16,
  },

  /* Title — Inter Bold 28, white */
  title: {
    margin: 0, fontSize: 28,
    fontFamily: 'Inter, sans-serif', fontWeight: 700,
    color: '#ffffff', textAlign: 'center', letterSpacing: '-0.3px',
  },

  /* Subtitle — Inter Regular 14, rgba(184,209,255) */
  subtitle: {
    margin: '6px 0 24px', fontSize: 14,
    fontFamily: 'Inter, sans-serif', fontWeight: 400,
    color: 'rgba(184,209,255,1)', textAlign: 'center',
  },

  /* Card — radius 10 (Figma value), white/9 fill, white/18 stroke, shadow y24 r64 */
  card: {
    width: 374, maxWidth: 'calc(100vw - 32px)',
    borderRadius: 10,
    background: 'rgba(255,255,255,0.09)',
    border: '1px solid rgba(255,255,255,0.18)',
    boxShadow: '0 24px 64px rgba(0,0,0,0.35)',
    padding: 24, boxSizing: 'border-box',
  },

  /* Toggle track — white/10, radius 12 */
  toggleTrack: {
    display: 'flex', background: 'rgba(255,255,255,0.10)',
    borderRadius: 12, padding: 4, gap: 4, marginBottom: 20,
  },
  toggleBtn: {
    flex: 1, height: 36, border: 'none', borderRadius: 10,
    background: 'transparent', cursor: 'pointer', padding: 0,
    transition: 'background 0.18s ease, box-shadow 0.18s ease',
  },
  /* Active pill — white fill, shadow y2 r6 */
  toggleBtnOn: {
    background: '#ffffff',
    boxShadow: '0 2px 6px rgba(0,0,0,0.08)',
  },
  /* Active label — Inter Semi Bold 13, rgb(31,56,153) */
  toggleLblOn: {
    fontSize: 13, fontFamily: 'Inter, sans-serif',
    fontWeight: 600, color: 'rgb(31,56,153)',
  },
  /* Inactive label — Inter Semi Bold 13, white/55 */
  toggleLblOff: {
    fontSize: 13, fontFamily: 'Inter, sans-serif',
    fontWeight: 600, color: 'rgba(255,255,255,0.55)',
  },

  form: { display: 'flex', flexDirection: 'column', gap: 14 },

  /* Field label — Inter Medium 13, white/88 */
  label: {
    fontSize: 13, fontFamily: 'Inter, sans-serif',
    fontWeight: 500, color: 'rgba(255,255,255,0.88)',
  },

  /* Input — 48h, radius 12, white/8 fill, white/18 border */
  input: {
    width: '100%', height: 48, padding: '0 16px',
    boxSizing: 'border-box', borderRadius: 12,
    background: 'rgba(255,255,255,0.08)',
    border: '1px solid rgba(255,255,255,0.18)',
    fontSize: 14, fontFamily: 'Inter, sans-serif',
    color: '#ffffff', caretColor: '#ffffff',
    transition: 'border-color 0.15s, box-shadow 0.15s',
  },

  /* Eye button — aligned to Figma ellipse position (right 14px) */
  eyeBtn: {
    position: 'absolute', right: 14, top: '50%',
    transform: 'translateY(-50%)',
    background: 'none', border: 'none', cursor: 'pointer',
    padding: 0, display: 'flex', alignItems: 'center', lineHeight: 0,
  },

  /* Submit — 50h, radius 14, white fill, blue text, shadow y6 r18 */
  submitBtn: {
    width: '100%', height: 50, marginTop: 4, borderRadius: 14,
    background: '#ffffff', border: 'none',
    fontSize: 15, fontFamily: 'Inter, sans-serif', fontWeight: 600,
    color: 'rgb(31,56,153)',
    boxShadow: '0 6px 18px rgba(0,0,0,0.22)',
    transition: 'opacity 0.15s, transform 0.1s',
  },

  /* Divider — 1px, white/10 */
  divider: {
    width: '100%', height: 1,
    background: 'rgba(255,255,255,0.10)',
    margin: '20px 0',
  },

  /* Demo box — radius 12, white/5 fill */
  demoBox: {
    background: 'rgba(255,255,255,0.05)',
    borderRadius: 12, padding: '12px 16px', textAlign: 'center',
  },

  /* Demo text — Inter Regular 11 */
  demoTxt: {
    margin: 0, fontSize: 11,
    fontFamily: 'Inter, sans-serif', fontWeight: 400,
  },
};

export default Login;