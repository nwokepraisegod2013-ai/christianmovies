'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import { signIn } from 'next-auth/react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Play, Mail, Lock, Loader, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

const schema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  rememberMe: z.boolean().optional(),
});

type FormData = z.infer<typeof schema>;

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get('callbackUrl') || '/browse';
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormData) => {
    setAuthError(null);
    try {
      const result = await signIn('credentials', {
        email: data.email,
        password: data.password,
        redirect: false,
        callbackUrl,
      });

      if (result?.error) {
        setAuthError('Invalid email or password. Please try again.');
      } else if (result?.ok) {
        router.push(callbackUrl);
        router.refresh();
      }
    } catch {
      setAuthError('Something went wrong. Please try again.');
    }
  };

  const handleGoogleSignIn = async () => {
    setIsGoogleLoading(true);
    await signIn('google', { callbackUrl });
  };

  return (
    <div className="min-h-screen bg-[#080808] flex">
      {/* Left Panel — Branding */}
      <div className="hidden lg:flex flex-col w-[45%] xl:w-1/2 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[rgba(139,26,26,0.3)] via-[#0d0d0f] to-[rgba(212,168,67,0.1)]" />
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'radial-gradient(ellipse at center, rgba(212,168,67,0.15) 0%, transparent 70%)',
          }}
        />

        {/* Pattern overlay */}
        <div
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage: `repeating-linear-gradient(
              45deg,
              rgba(212,168,67,0.3) 0px,
              rgba(212,168,67,0.3) 1px,
              transparent 1px,
              transparent 40px
            )`,
          }}
        />

        <div className="relative z-10 flex flex-col h-full p-12">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3">
            <div className="relative w-10 h-10">
              <div className="absolute inset-0 bg-gradient-to-br from-[#D4A843] to-[#8B1A1A] rounded-xl" />
              <Play className="absolute inset-0 m-auto w-5 h-5 text-white fill-white" />
            </div>
            <span className="font-display font-bold text-xl tracking-wide text-gold-gradient">
              ChristianMovies
            </span>
          </Link>

          {/* Hero content */}
          <div className="flex-1 flex flex-col justify-center">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
            >
              <h2 className="font-display text-4xl xl:text-5xl font-bold text-[#F5F5F0] mb-6 leading-tight">
                Stream Faith.
                <br />
                <span className="text-gold-gradient">Live Truth.</span>
              </h2>
              <p className="text-[#606068] text-lg leading-relaxed max-w-sm">
                Thousands of Christian movies, gospel dramas, testimonies, and African faith films —
                all in one place.
              </p>
            </motion.div>

            {/* Feature List */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3, duration: 0.7 }}
              className="mt-10 space-y-3"
            >
              {[
                'HD & 4K streaming with adaptive quality',
                'Download for offline viewing',
                'African Christian cinema collection',
                'Live church services & crusades',
              ].map((feature) => (
                <div key={feature} className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded-full bg-[rgba(212,168,67,0.15)] border border-[rgba(212,168,67,0.3)] flex items-center justify-center shrink-0">
                    <span className="text-[#D4A843] text-xs">✓</span>
                  </div>
                  <span className="text-sm text-[#A0A0A8]">{feature}</span>
                </div>
              ))}
            </motion.div>
          </div>

          <p className="text-xs text-[#404048]">
            © {new Date().getFullYear()} ChristianMovies. All rights reserved.
          </p>
        </div>
      </div>

      {/* Right Panel — Auth Form */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-sm"
        >
          {/* Mobile Logo */}
          <Link href="/" className="flex items-center gap-2.5 mb-10 lg:hidden">
            <div className="relative w-8 h-8">
              <div className="absolute inset-0 bg-gradient-to-br from-[#D4A843] to-[#8B1A1A] rounded-lg" />
              <Play className="absolute inset-0 m-auto w-4 h-4 text-white fill-white" />
            </div>
            <span className="font-display font-bold text-base text-gold-gradient">ChristianMovies</span>
          </Link>

          <h1 className="font-display text-2xl font-bold text-[#F5F5F0] mb-1">Welcome back</h1>
          <p className="text-sm text-[#606068] mb-8">
            Don&apos;t have an account?{' '}
            <Link href="/auth/register" className="text-[#D4A843] hover:text-[#F0C874] transition-colors">
              Start free trial
            </Link>
          </p>

          {/* Error Alert */}
          {authError && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-2.5 p-3.5 mb-5 bg-[rgba(192,57,43,0.1)] border border-[rgba(192,57,43,0.3)] rounded-xl"
            >
              <AlertCircle className="w-4 h-4 text-[#ff6b6b] shrink-0" />
              <p className="text-sm text-[#ff6b6b]">{authError}</p>
            </motion.div>
          )}

          {/* Google Sign In */}
          <button
            onClick={handleGoogleSignIn}
            disabled={isGoogleLoading}
            className="w-full btn-secondary py-3 mb-5 text-sm relative"
          >
            {isGoogleLoading ? (
              <Loader className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                </svg>
                Continue with Google
              </>
            )}
          </button>

          {/* Divider */}
          <div className="flex items-center gap-3 mb-5">
            <div className="flex-1 h-px bg-[rgba(255,255,255,0.06)]" />
            <span className="text-xs text-[#404048]">or continue with email</span>
            <div className="flex-1 h-px bg-[rgba(255,255,255,0.06)]" />
          </div>

          {/* Email Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Email */}
            <div>
              <label className="block text-xs font-medium text-[#A0A0A8] mb-1.5" htmlFor="email">
                Email address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#606068]" />
                <input
                  {...register('email')}
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  className={cn(
                    'input-glass pl-10',
                    errors.email && 'border-[rgba(192,57,43,0.5)] focus:border-[#C0392B]',
                  )}
                />
              </div>
              {errors.email && (
                <p className="text-xs text-[#ff6b6b] mt-1">{errors.email.message}</p>
              )}
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-medium text-[#A0A0A8]" htmlFor="password">
                  Password
                </label>
                <Link
                  href="/auth/forgot-password"
                  className="text-xs text-[#D4A843] hover:text-[#F0C874] transition-colors"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#606068]" />
                <input
                  {...register('password')}
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  className={cn(
                    'input-glass pl-10 pr-10',
                    errors.password && 'border-[rgba(192,57,43,0.5)]',
                  )}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#606068] hover:text-[#A0A0A8]"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs text-[#ff6b6b] mt-1">{errors.password.message}</p>
              )}
            </div>

            {/* Remember Me */}
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                {...register('rememberMe')}
                type="checkbox"
                className="w-4 h-4 rounded border-[rgba(255,255,255,0.15)] bg-[rgba(255,255,255,0.04)] accent-[#D4A843]"
              />
              <span className="text-sm text-[#606068]">Remember me for 30 days</span>
            </label>

            {/* Submit */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary w-full py-3.5 mt-2"
            >
              {isSubmitting ? (
                <Loader className="w-4 h-4 animate-spin" />
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          <p className="text-xs text-[#404048] text-center mt-6">
            By continuing, you agree to our{' '}
            <Link href="/terms" className="text-[#606068] hover:text-[#A0A0A8] underline">
              Terms
            </Link>{' '}
            and{' '}
            <Link href="/privacy" className="text-[#606068] hover:text-[#A0A0A8] underline">
              Privacy Policy
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
