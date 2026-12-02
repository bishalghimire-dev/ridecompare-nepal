import { useState, useEffect } from 'react';
import { User, ShieldCheck, Route, Clock, Settings, LogOut, Mail, Phone } from 'lucide-react';
import Button from '../components/common/Button';
import Card from '../components/common/Card';
import { useAuth } from '../context/AuthContext';
import { getProfile, updateProfile } from '../services/api';

const Profile = ({ user, onLogout }) => {
  const { logout, loading: authLoading } = useAuth();
  const [editMode, setEditMode] = useState(false);
  const [displayName, setDisplayName] = useState(user?.display_name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [saving, setSaving] = useState(false);
  const [profileLoading, setProfileLoading] = useState(true);

  // Load fresh profile from backend
  useEffect(() => {
    let mounted = true;
    const loadProfile = async () => {
      try {
        const { data } = await getProfile();
        if (mounted) {
          setDisplayName(data.user.display_name || '');
          setPhone(data.user.phone || '');
        }
      } catch (err) {
        console.warn('[Profile] Failed to load profile:', err.message);
      } finally {
        if (mounted) setProfileLoading(false);
      }
    };

    if (!authLoading) {
      loadProfile();
    }
    return () => {
      mounted = false;
    };
  }, [authLoading]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await updateProfile({ display_name: displayName, phone });
      setDisplayName(data.user.display_name);
      setEditMode(false);
    } catch (err) {
      alert(err.message || 'Failed to save profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <header className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Profile</h1>
          <p className="text-gray-600 mt-1">Manage your account and preferences.</p>
        </header>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Profile card */}
          <div className="lg:col-span-2">
            <Card className="p-8">
              <div className="flex flex-col md:flex-row md:items-center gap-6 mb-8">
                <div className="w-24 h-24 rounded-2xl bg-brand-100 flex items-center justify-center text-brand-600 text-4xl font-bold shadow-lg shadow-brand-200/40">
                  {(user?.displayName || 'U').charAt(0).toUpperCase()}
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">
                    {user?.displayName || 'User'}
                  </h2>
                  <p className="text-gray-600">{user?.email || 'user@example.com'}</p>
                  {user && (
                    <span className="inline-flex items-center gap-1 mt-2 px-3 py-1 rounded-full bg-green-100 text-green-700 text-xs font-semibold border border-green-200">
                      <span className="w-2 h-2 rounded-full bg-green-500" /> Verified
                    </span>
                  )}
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-4 px-4 py-4 bg-gray-50 rounded-xl border border-gray-100">
                  <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center text-gray-600">
                    <User className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Display name</p>
                    <p className="text-gray-900">{displayName || '—'}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 px-4 py-4 bg-gray-50 rounded-xl border border-gray-100">
                  <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center text-gray-600">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Email</p>
                    <p className="text-gray-900">{user?.email || '—'}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 px-4 py-4 bg-gray-50 rounded-xl border border-gray-100">
                  <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center text-gray-600">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Phone</p>
                    <p className="text-gray-900">{phone || '—'}</p>
                  </div>
                </div>

                {!editMode ? (
                  <Button variant="outline" onClick={() => setEditMode(true)} className="w-full">
                    Edit profile
                  </Button>
                ) : (
                  <>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs font-medium text-gray-500 mb-1 uppercase tracking-wider">Display name</label>
                        <input
                          type="text"
                          value={displayName}
                          onChange={(e) => setDisplayName(e.target.value)}
                          className="input-field"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-500 mb-1 uppercase tracking-wider">Phone</label>
                        <input
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          className="input-field"
                        />
                      </div>
                    </div>
                    <div className="flex gap-3">
                      <Button variant="primary" onClick={handleSave} className="flex-1" loading={saving}>
                        Save
                      </Button>
                      <Button variant="ghost" onClick={() => setEditMode(false)}>
                        Cancel
                      </Button>
                    </div>
                  </>
                )}
              </div>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card className="p-6">
              <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-6">Account</h3>
              <div className="space-y-4">
                <button className="flex items-center gap-3 w-full text-left px-4 py-3 rounded-xl text-gray-700 hover:bg-gray-50 hover:text-brand-600 transition-colors">
                  <Route className="w-4 h-4" />
                  <span>Payment methods</span>
                </button>
                <button className="flex items-center gap-3 w-full text-left px-4 py-3 rounded-xl text-gray-700 hover:bg-gray-50 hover:text-brand-600 transition-colors">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Safety & privacy</span>
                </button>
                <button className="flex items-center gap-3 w-full text-left px-4 py-3 rounded-xl text-gray-700 hover:bg-gray-50 hover:text-brand-600 transition-colors">
                  <Settings className="w-4 h-4" />
                  <span>App settings</span>
                </button>
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-6">Prototype info</h3>
              <div className="space-y-4 text-sm text-gray-600">
                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-gray-900">All fares simulated</p>
                    <p className="text-gray-500">Live provider quotes coming in Phase 4</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Route className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-gray-900">Kathmandu Valley</p>
                    <p className="text-gray-500">Initial launch region</p>
                  </div>
                </div>
              </div>
            </Card>

            <div className="pt-4">
              <Button variant="danger" onClick={onLogout} className="w-full">
                <LogOut className="w-4 h-4 mr-2" />
                Sign out
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;