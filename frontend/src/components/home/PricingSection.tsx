'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Check, Crown, Zap, Star } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn, formatCurrency } from '@/lib/utils';

const PLANS = [
  {
    id: 'free',
    name: 'Free',
    description: 'Explore the basics of faith streaming',
    monthly: 0,
    yearly: 0,
    currency: 'NGN',
    icon: Star,
    color: 'text-[#606068]',
    borderColor: 'border-[rgba(255,255,255,0.08)]',
    features: [
      'Access to free titles',
      'Standard definition (480p)',
      'Watch on 1 device',
      'Limited library',
      'Ads supported',
    ],
    cta: 'Get Started Free',
    ctaVariant: 'secondary' as const,
  },
  {
    id: 'standard',
    name: 'Standard',
    description: 'Perfect for individuals & families',
    monthly: 150000,
    yearly: 1440000,
    currency: 'NGN',
    icon: Zap,
    color: 'text-[#D4A843]',
    borderColor: 'border-[rgba(212,168,67,0.3)]',
    isPopular: true,
    features: [
      'Full library access',
      'HD streaming (1080p)',
      'Watch on 3 devices',
      'Download 10 titles',
      'No ads',
      'New releases',
      'African cinema collection',
    ],
    cta: 'Start 7-Day Free Trial',
    ctaVariant: 'primary' as const,
  },
  {
    id: 'premium',
    name: 'Premium',
    description: 'Ultimate for churches & large families',
    monthly: 300000,
    yearly: 2880000,
    currency: 'NGN',
    icon: Crown,
    color: 'text-[#A07830]',
    borderColor: 'border-[rgba(160,120,48,0.3)]',
    features: [
      'Everything in Standard',
      '4K Ultra HD streaming',
      'Watch on 6 devices',
      'Unlimited downloads',
      'Priority support',
      'Early access to new content',
      'Watch parties (up to 10)',
      'Church channel access',
    ],
    cta: 'Start 7-Day Free Trial',
    ctaVariant: 'secondary' as const,
  },
];

export function PricingSection() {
  const [interval, setInterval] = useState<'monthly' | 'yearly'>('monthly');
  const yearlyDiscount = 20;

  return (
    <section className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="text-center mb-12">
        <span className="badge badge-gold mb-3">Simple Pricing</span>
        <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#F5F5F0] mb-4">
          Choose Your Faith Plan
        </h2>
        <p className="text-[#A0A0A8] max-w-md mx-auto">
          Stream unlimited Christian content. Cancel anytime. No hidden fees.
        </p>

        {/* Toggle */}
        <div className="flex items-center justify-center gap-3 mt-7">
          <span className={cn('text-sm', interval === 'monthly' ? 'text-[#F5F5F0]' : 'text-[#606068]')}>
            Monthly
          </span>
          <button
            onClick={() => setInterval(interval === 'monthly' ? 'yearly' : 'monthly')}
            className={cn(
              'relative w-12 h-6 rounded-full transition-colors duration-300',
              interval === 'yearly' ? 'bg-[#D4A843]' : 'bg-[rgba(255,255,255,0.1)]',
            )}
            aria-label="Toggle billing interval"
          >
            <span
              className={cn(
                'absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform duration-300',
                interval === 'yearly' ? 'translate-x-7' : 'translate-x-1',
              )}
            />
          </button>
          <span className={cn('text-sm flex items-center gap-1.5', interval === 'yearly' ? 'text-[#F5F5F0]' : 'text-[#606068]')}>
            Yearly
            <span className="badge badge-gold text-[0.6rem]">Save {yearlyDiscount}%</span>
          </span>
        </div>
      </div>

      {/* Plan Cards */}
      <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
        {PLANS.map((plan, i) => {
          const price = interval === 'yearly' ? plan.yearly / 12 : plan.monthly;
          const Icon = plan.icon;

          return (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className={cn(
                'relative glass rounded-2xl p-6 border flex flex-col',
                plan.borderColor,
                plan.isPopular && 'ring-1 ring-[rgba(212,168,67,0.4)]',
              )}
            >
              {plan.isPopular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="badge badge-gold px-3 py-1 text-xs shadow-gold whitespace-nowrap">
                    ⭐ Most Popular
                  </span>
                </div>
              )}

              {/* Plan Header */}
              <div className="mb-6">
                <div className={cn('w-10 h-10 rounded-xl glass-light flex items-center justify-center mb-3', plan.color)}>
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-display text-lg font-semibold text-[#F5F5F0]">{plan.name}</h3>
                <p className="text-sm text-[#606068] mt-1">{plan.description}</p>
              </div>

              {/* Price */}
              <div className="mb-6">
                {price === 0 ? (
                  <div className="flex items-end gap-1">
                    <span className="font-display text-4xl font-bold text-[#F5F5F0]">Free</span>
                  </div>
                ) : (
                  <>
                    <div className="flex items-end gap-1">
                      <span className="font-display text-4xl font-bold text-[#F5F5F0]">
                        ₦{(price / 100).toLocaleString()}
                      </span>
                      <span className="text-sm text-[#606068] pb-1">/mo</span>
                    </div>
                    {interval === 'yearly' && (
                      <p className="text-xs text-[#D4A843] mt-1">
                        Billed ₦{(plan.yearly / 100).toLocaleString()} annually
                      </p>
                    )}
                  </>
                )}
              </div>

              {/* Features */}
              <ul className="space-y-2.5 mb-8 flex-1">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5">
                    <div className="w-4 h-4 rounded-full bg-[rgba(212,168,67,0.15)] border border-[rgba(212,168,67,0.3)] flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-2.5 h-2.5 text-[#D4A843]" />
                    </div>
                    <span className="text-sm text-[#A0A0A8]">{feature}</span>
                  </li>
                ))}
              </ul>

              {/* CTA */}
              <Link
                href={plan.id === 'free' ? '/auth/register' : `/subscribe/${plan.id}`}
                className={cn(
                  'text-center text-sm py-3 rounded-xl transition-all',
                  plan.ctaVariant === 'primary' ? 'btn-primary' : 'btn-secondary',
                )}
              >
                {plan.cta}
              </Link>
            </motion.div>
          );
        })}
      </div>

      {/* Payment Methods */}
      <p className="text-center text-xs text-[#404048] mt-8">
        Secure payment via Paystack · Flutterwave · Stripe · Visa · Mastercard
      </p>
    </section>
  );
}
