import { useState, FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext';
import { useAppData } from '../context/AppDataContext';
import { formatShortDate } from '../utils/format';
import { getInitials } from '../utils/matching';
import { PageHeader } from '../components/ui/PageHeader';
import { FormField } from '../components/ui/FormField';

export default function ProfilePage() {
  const { user, updateProfile, logout } = useAuth();
  const { items, claims } = useAppData();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name || '');
  const [department, setDepartment] = useState(user?.department || '');
  const [semester, setSemester] = useState(user?.semester || '');

  if (!user) return null;

  const myItems = items.filter((i) => i.reporterId === user.id);
  const myReturned = myItems.filter((i) => i.status === 'returned').length;
  const myClaimsCount = claims.filter(
    (c) => c.claimantId === user.id || c.ownerReporterId === user.id
  ).length;

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    updateProfile({
      name: name.trim(),
      department: department.trim() || undefined,
      semester: semester.trim() || undefined,
    });
    toast.success('Profile preferences saved locally.');
  };

  const togglePref = (key: keyof typeof user.notificationPrefs) => {
    updateProfile({
      notificationPrefs: {
        ...user.notificationPrefs,
        [key]: !user.notificationPrefs[key],
      },
    });
    toast.success('Notification preference updated.');
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      <PageHeader
        eyebrow="Demo Profile"
        title="Student profile"
        description="Manage your display name, department label, and local notification preferences."
        action={
          <button
            type="button"
            onClick={() => {
              logout();
              toast.info('Signed out of demo session.');
              navigate('/');
            }}
            className="btn-secondary"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Logout</span>
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <aside className="space-y-6 lg:col-span-4">
          <div className="card-surface p-6 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-[#C5D5EE] bg-[#EDF2FA] font-display text-xl font-semibold text-[#2457A7]">
              {getInitials(user.name)}
            </div>
            <h2 className="mt-4 font-display text-lg font-semibold text-[#17212B]">
              {user.name}
            </h2>
            <p className="mt-1 text-xs text-[#66717D] break-all">{user.email}</p>
            <p className="mt-3 text-xs text-[#66717D] tabular-nums">
              Joined {formatShortDate(user.joinedAt)}
            </p>
          </div>

          <div className="card-surface divide-y divide-[#EDF0F2] text-sm">
            <div className="flex items-center justify-between px-5 py-3.5">
              <span className="text-[#66717D]">Total reports</span>
              <span className="font-semibold text-[#17212B] tabular-nums">{myItems.length}</span>
            </div>
            <div className="flex items-center justify-between px-5 py-3.5">
              <span className="text-[#66717D]">Returned</span>
              <span className="font-semibold text-[#27866A] tabular-nums">{myReturned}</span>
            </div>
            <div className="flex items-center justify-between px-5 py-3.5">
              <span className="text-[#66717D]">Claims involved</span>
              <span className="font-semibold text-[#2457A7] tabular-nums">{myClaimsCount}</span>
            </div>
          </div>

          <Link to="/admin" className="btn-secondary w-full text-xs">
            Open Admin Prototype View
          </Link>
        </aside>

        <div className="space-y-6 lg:col-span-8">
          <form onSubmit={handleSave} className="card-surface space-y-5 p-6">
            <h2 className="font-display text-base font-semibold text-[#17212B]">
              Account details
            </h2>
            <FormField label="Full Name" htmlFor="profile-name" required>
              <input
                id="profile-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-11 w-full rounded-lg border border-[#DCE2E6] bg-white px-3.5 text-sm text-[#17212B] focus:border-[#2457A7] focus:outline-none"
              />
            </FormField>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="Department (optional)" htmlFor="profile-dept">
                <input
                  id="profile-dept"
                  type="text"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="h-11 w-full rounded-lg border border-[#DCE2E6] bg-white px-3.5 text-sm text-[#17212B] focus:border-[#2457A7] focus:outline-none"
                />
              </FormField>
              <FormField label="Semester (optional)" htmlFor="profile-sem">
                <input
                  id="profile-sem"
                  type="text"
                  value={semester}
                  onChange={(e) => setSemester(e.target.value)}
                  placeholder="e.g., 5th Semester"
                  className="h-11 w-full rounded-lg border border-[#DCE2E6] bg-white px-3.5 text-sm text-[#17212B] focus:border-[#2457A7] focus:outline-none"
                />
              </FormField>
            </div>
            <div className="flex justify-end">
              <button type="submit" className="btn-primary">
                Save Changes
              </button>
            </div>
          </form>

          <section className="card-surface p-6">
            <h2 className="font-display text-base font-semibold text-[#17212B]">
              Notification preferences
            </h2>
            <p className="mt-1 text-xs text-[#66717D]">
              Controls simulated local alerts inside this prototype.
            </p>
            <div className="mt-4 divide-y divide-[#EDF0F2]">
              {(
                [
                  {
                    key: 'matchAlerts',
                    label: 'Potential match alerts',
                    desc: 'Notify when an opposite report shares attributes with yours.',
                  },
                  {
                    key: 'claimUpdates',
                    label: 'Claim verification updates',
                    desc: 'Notify when a claim is submitted, approved, or rejected.',
                  },
                  {
                    key: 'expiryReminders',
                    label: 'Report expiry reminders',
                    desc: 'Notify before older listings move into expired status.',
                  },
                ] as const
              ).map((pref) => (
                <label
                  key={pref.key}
                  className="flex cursor-pointer items-start justify-between gap-4 py-4"
                >
                  <div>
                    <span className="block text-sm font-medium text-[#17212B]">{pref.label}</span>
                    <span className="mt-0.5 block text-xs text-[#66717D]">{pref.desc}</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={user.notificationPrefs[pref.key]}
                    onChange={() => togglePref(pref.key)}
                    className="mt-1 h-4 w-4 accent-[#2457A7]"
                  />
                </label>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
