import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, Info } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext';
import { FormField } from '../components/ui/FormField';
import { Modal } from '../components/ui/Modal';

const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.'),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const { login, loginAsDemo } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from || '/dashboard';

  const [showPassword, setShowPassword] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: 'priyabrat.sahu@iter.example',
      password: '',
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setAuthError(null);
    try {
      const user = await login(values.email, values.password);
      toast.success(`Signed in as ${user.name} (demo session)`);
      navigate(from, { replace: true });
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to sign in.');
    }
  };

  const handleDemoLogin = async (role: 'student' | 'admin') => {
    setAuthError(null);
    try {
      const user = await loginAsDemo(role);
      toast.success(`Signed in as ${user.name} (${role} demo)`);
      navigate(role === 'admin' ? '/admin' : from, { replace: true });
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to start demo session.');
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-14rem)] max-w-6xl items-center justify-center px-4 py-14 sm:px-6 lg:px-8">
      <div className="w-full max-w-md">
        <div className="mb-8">
          <p className="text-xs font-medium text-[#2457A7]">Demo Authentication</p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#17212B]">
            Welcome back
          </h1>
          <p className="mt-2 text-sm text-[#66717D]">
            Sign in to report items, review matches, and manage ownership claims.
          </p>
        </div>

        <div className="card-surface p-6 sm:p-8">
          <div className="mb-6 flex items-start gap-2.5 rounded-lg border border-[#DCE2E6] bg-[#F7F8F6] p-3 text-xs leading-relaxed text-[#525E69]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#2457A7]" aria-hidden="true" />
            <p>
              This is a frontend prototype. Demo authentication creates a local session and does not verify real student identities or store passwords.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
            <FormField label="Student Email" htmlFor="login-email" required error={errors.email?.message}>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                {...register('email')}
                className="h-11 w-full rounded-lg border border-[#DCE2E6] bg-white px-3.5 text-sm text-[#17212B] focus:border-[#2457A7] focus:outline-none"
                placeholder="name@iter.example"
              />
            </FormField>

            <FormField label="Password" htmlFor="login-password" required error={errors.password?.message}>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  {...register('password')}
                  className="h-11 w-full rounded-lg border border-[#DCE2E6] bg-white px-3.5 pr-11 text-sm text-[#17212B] focus:border-[#2457A7] focus:outline-none"
                  placeholder="Enter demo password (6+ chars)"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1.5 text-[#66717D] hover:text-[#17212B]"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </FormField>

            <div className="flex items-center justify-end">
              <button
                type="button"
                onClick={() => setForgotOpen(true)}
                className="text-xs font-medium text-[#2457A7] hover:text-[#1B4383]"
              >
                Forgot password?
              </button>
            </div>

            {authError && (
              <p role="alert" className="rounded-lg bg-[#FBECEB] px-3 py-2 text-xs font-medium text-[#A93932]">
                {authError}
              </p>
            )}

            <button type="submit" disabled={isSubmitting} className="btn-primary w-full !py-2.5">
              {isSubmitting ? 'Signing in...' : 'Login'}
            </button>
          </form>

          <div className="my-6 flex items-center gap-3 text-xs text-[#66717D]">
            <span className="h-px flex-1 bg-[#DCE2E6]" />
            <span>Quick demo access</span>
            <span className="h-px flex-1 bg-[#DCE2E6]" />
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => handleDemoLogin('student')}
              className="btn-secondary !py-2 text-xs"
            >
              Demo Student
            </button>
            <button
              type="button"
              onClick={() => handleDemoLogin('admin')}
              className="btn-secondary !py-2 text-xs"
            >
              Demo Moderator
            </button>
          </div>
        </div>

        <p className="mt-6 text-center text-sm text-[#66717D]">
          New to ITER FindIt?{' '}
          <Link to="/register" className="font-medium text-[#2457A7] hover:text-[#1B4383]">
            Create a demo account
          </Link>
        </p>
      </div>

      <Modal
        open={forgotOpen}
        onClose={() => setForgotOpen(false)}
        title="Reset password (prototype)"
        description="Password reset emails are simulated locally in this frontend prototype."
        maxWidthClass="max-w-md"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!resetEmail.trim()) return;
            toast.success('Simulated reset link queued for demonstration.');
            setResetEmail('');
            setForgotOpen(false);
          }}
          className="space-y-4"
        >
          <FormField label="Email Address" htmlFor="reset-email" required>
            <input
              id="reset-email"
              type="email"
              required
              value={resetEmail}
              onChange={(e) => setResetEmail(e.target.value)}
              placeholder="name@iter.example"
              className="h-11 w-full rounded-lg border border-[#DCE2E6] bg-white px-3.5 text-sm text-[#17212B] focus:border-[#2457A7] focus:outline-none"
            />
          </FormField>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setForgotOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Send Reset Link
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
