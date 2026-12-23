import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, Info } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext';
import { FormField } from '../components/ui/FormField';

const registerSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Enter your full name (at least 2 characters).'),
    email: z.string().trim().email('Enter a valid email address.'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters.')
      .regex(/[A-Za-z]/, 'Include at least one letter.')
      .regex(/[0-9]/, 'Include at least one number.'),
    confirmPassword: z.string(),
  })
  .refine((vals) => vals.password === vals.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

type RegisterValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const { register: registerAccount } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (values: RegisterValues) => {
    setSubmitError(null);
    try {
      const user = await registerAccount(values.fullName, values.email, values.password);
      toast.success(`Welcome to ITER FindIt, ${user.name}! (demo profile)`);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Unable to register demo account.');
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-14rem)] max-w-6xl items-center justify-center px-4 py-14 sm:px-6 lg:px-8">
      <div className="w-full max-w-md">
        <div className="mb-8">
          <p className="text-xs font-medium text-[#2457A7]">Demo Registration</p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#17212B]">
            Create student profile
          </h1>
          <p className="mt-2 text-sm text-[#66717D]">
            Start reporting lost or found items and tracking ownership claims locally.
          </p>
        </div>

        <div className="card-surface p-6 sm:p-8">
          <div className="mb-6 flex items-start gap-2.5 rounded-lg border border-[#DCE2E6] bg-[#F7F8F6] p-3 text-xs leading-relaxed text-[#525E69]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#2457A7]" aria-hidden="true" />
            <p>
              Prototype notice: Passwords are validated in the form only and are never saved in browser storage. No real university email verification occurs.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <FormField label="Full Name" htmlFor="reg-name" required error={errors.fullName?.message}>
              <input
                id="reg-name"
                type="text"
                autoComplete="name"
                {...register('fullName')}
                placeholder="e.g., Priyabrat Sahu"
                className="h-11 w-full rounded-lg border border-[#DCE2E6] bg-white px-3.5 text-sm text-[#17212B] focus:border-[#2457A7] focus:outline-none"
              />
            </FormField>

            <FormField label="Email Address" htmlFor="reg-email" required error={errors.email?.message}>
              <input
                id="reg-email"
                type="email"
                autoComplete="email"
                {...register('email')}
                placeholder="name@iter.example"
                className="h-11 w-full rounded-lg border border-[#DCE2E6] bg-white px-3.5 text-sm text-[#17212B] focus:border-[#2457A7] focus:outline-none"
              />
            </FormField>

            <FormField
              label="Password"
              htmlFor="reg-password"
              required
              hint="Minimum 8 characters with at least one letter and one number."
              error={errors.password?.message}
            >
              <div className="relative">
                <input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  {...register('password')}
                  className="h-11 w-full rounded-lg border border-[#DCE2E6] bg-white px-3.5 pr-11 text-sm text-[#17212B] focus:border-[#2457A7] focus:outline-none"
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

            <FormField
              label="Confirm Password"
              htmlFor="reg-confirm"
              required
              error={errors.confirmPassword?.message}
            >
              <input
                id="reg-confirm"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                {...register('confirmPassword')}
                className="h-11 w-full rounded-lg border border-[#DCE2E6] bg-white px-3.5 text-sm text-[#17212B] focus:border-[#2457A7] focus:outline-none"
              />
            </FormField>

            {submitError && (
              <p role="alert" className="rounded-lg bg-[#FBECEB] px-3 py-2 text-xs font-medium text-[#A93932]">
                {submitError}
              </p>
            )}

            <button type="submit" disabled={isSubmitting} className="btn-primary mt-2 w-full !py-2.5">
              {isSubmitting ? 'Creating account...' : 'Register Demo Account'}
            </button>
          </form>
        </div>

        <p className="mt-6 text-center text-sm text-[#66717D]">
          Already registered?{' '}
          <Link to="/login" className="font-medium text-[#2457A7] hover:text-[#1B4383]">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
