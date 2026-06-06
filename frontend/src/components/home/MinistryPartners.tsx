'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Star, Smartphone, MonitorPlay } from 'lucide-react';

// ─── Ministry Partners ────────────────────────────────────────────────────────

const MINISTRIES = [
  { name: 'Mount Zion Faith Ministries', abbr: 'MZ', country: 'Nigeria' },
  { name: 'Dunamis International', abbr: 'DIG', country: 'Nigeria' },
  { name: 'Living Faith Church', abbr: 'WOF', country: 'Nigeria' },
  { name: 'RCCG', abbr: 'RCCG', country: 'Nigeria' },
  { name: 'Covenant Nation', abbr: 'CN', country: 'Nigeria' },
  { name: 'Daystar Christian', abbr: 'DC', country: 'Nigeria' },
];

export function MinistryPartners() {
  return (
    <section className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-8">
        <span className="badge badge-glass mb-3">Ministry Partners</span>
        <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#F5F5F0]">
          Trusted by Leading Ministries
        </h2>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {MINISTRIES.map((ministry, i) => (
          <motion.div
            key={ministry.abbr}
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.07 }}
            className="glass rounded-xl p-4 flex flex-col items-center gap-2 hover:border-[rgba(212,168,67,0.25)] transition-colors cursor-pointer group"
          >
            <div className="w-12 h-12 rounded-full glass-gold flex items-center justify-center">
              <span className="font-display text-xs font-bold text-[#D4A843]">{ministry.abbr}</span>
            </div>
            <div className="text-center">
              <p className="text-[0.65rem] font-medium text-[#A0A0A8] group-hover:text-[#D4A843] transition-colors leading-tight">
                {ministry.name}
              </p>
              <p className="text-[0.55rem] text-[#404048] mt-0.5">{ministry.country}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="text-center mt-5">
        <Link href="/ministries" className="text-sm text-[#D4A843] hover:text-[#F0C874] transition-colors">
          Partner with us →
        </Link>
      </div>
    </section>
  );
}

// ─── Testimonials ─────────────────────────────────────────────────────────────

const TESTIMONIALS = [
  {
    name: 'Adaeze Okonkwo',
    location: 'Lagos, Nigeria',
    rating: 5,
    text: 'ChristianMovies has transformed our family movie nights. We now watch powerful faith content every weekend. The African collection is incredible!',
    initials: 'AO',
  },
  {
    name: 'Pastor Emmanuel Adeyemi',
    location: 'Abuja, Nigeria',
    rating: 5,
    text: 'I use ChristianMovies to show powerful testimonies during our midweek services. The quality is outstanding and the content is genuinely anointed.',
    initials: 'PE',
  },
  {
    name: 'Grace Mutua',
    location: 'Nairobi, Kenya',
    rating: 5,
    text: 'Finally a streaming platform that understands African Christian culture. Mount Zion films, gospel dramas — everything I grew up watching, now in HD!',
    initials: 'GM',
  },
  {
    name: 'Chukwuemeka Eze',
    location: 'Port Harcourt, Nigeria',
    rating: 5,
    text: 'The offline download feature is a game changer. I download movies on WiFi and watch during my commute. No buffering, excellent quality.',
    initials: 'CE',
  },
];

export function TestimonialSection() {
  return (
    <section className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-10">
        <span className="badge badge-gold mb-3">Testimonials</span>
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F5F5F0]">
          What Believers Say
        </h2>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {TESTIMONIALS.map((t, i) => (
          <motion.div
            key={t.name}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            className="glass rounded-2xl p-5 flex flex-col gap-4"
          >
            {/* Stars */}
            <div className="flex gap-0.5">
              {Array.from({ length: t.rating }).map((_, j) => (
                <Star key={j} className="w-3.5 h-3.5 text-[#D4A843] fill-current" />
              ))}
            </div>

            {/* Quote */}
            <p className="text-sm text-[#A0A0A8] leading-relaxed flex-1">&ldquo;{t.text}&rdquo;</p>

            {/* User */}
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#D4A843] to-[#8B1A1A] flex items-center justify-center text-xs font-bold text-white shrink-0">
                {t.initials}
              </div>
              <div>
                <p className="text-xs font-semibold text-[#F5F5F0]">{t.name}</p>
                <p className="text-[0.65rem] text-[#606068]">{t.location}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

// ─── App Download Banner ──────────────────────────────────────────────────────

export function AppDownloadBanner() {
  return (
    <section className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 mb-8">
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        className="glass-gold rounded-3xl overflow-hidden"
      >
        <div className="relative p-8 sm:p-12 flex flex-col md:flex-row items-center gap-8">
          {/* Background decoration */}
          <div className="absolute inset-0 opacity-5" style={{
            backgroundImage: 'radial-gradient(circle at 80% 50%, rgba(212,168,67,0.6) 0%, transparent 60%)',
          }} />

          {/* Content */}
          <div className="relative z-10 flex-1 text-center md:text-left">
            <span className="badge badge-gold mb-3">Mobile App</span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F5F5F0] mb-3">
              Watch Anywhere, Anytime
            </h2>
            <p className="text-[#A0A0A8] max-w-md mb-6">
              Download the ChristianMovies app for Android and iOS. Watch offline, stream live
              crusades, and never miss a new release.
            </p>

            <div className="flex items-center gap-3 justify-center md:justify-start flex-wrap">
              {/* Google Play */}
              <a
                href="#"
                className="flex items-center gap-2.5 px-4 py-2.5 glass rounded-xl border border-[rgba(255,255,255,0.1)] hover:border-[rgba(212,168,67,0.3)] transition-all group"
              >
                <div className="w-8 h-8 flex items-center justify-center">
                  <Smartphone className="w-5 h-5 text-[#D4A843]" />
                </div>
                <div className="text-left">
                  <p className="text-[0.6rem] text-[#606068] leading-none">Get it on</p>
                  <p className="text-sm font-semibold text-[#F5F5F0] group-hover:text-[#D4A843] transition-colors">
                    Google Play
                  </p>
                </div>
              </a>

              {/* App Store */}
              <a
                href="#"
                className="flex items-center gap-2.5 px-4 py-2.5 glass rounded-xl border border-[rgba(255,255,255,0.1)] hover:border-[rgba(212,168,67,0.3)] transition-all group"
              >
                <div className="w-8 h-8 flex items-center justify-center">
                  <Smartphone className="w-5 h-5 text-[#D4A843]" />
                </div>
                <div className="text-left">
                  <p className="text-[0.6rem] text-[#606068] leading-none">Download on the</p>
                  <p className="text-sm font-semibold text-[#F5F5F0] group-hover:text-[#D4A843] transition-colors">
                    App Store
                  </p>
                </div>
              </a>

              {/* Smart TV */}
              <a
                href="#"
                className="flex items-center gap-2.5 px-4 py-2.5 glass rounded-xl border border-[rgba(255,255,255,0.1)] hover:border-[rgba(212,168,67,0.3)] transition-all group"
              >
                <div className="w-8 h-8 flex items-center justify-center">
                  <MonitorPlay className="w-5 h-5 text-[#D4A843]" />
                </div>
                <div className="text-left">
                  <p className="text-[0.6rem] text-[#606068] leading-none">Available on</p>
                  <p className="text-sm font-semibold text-[#F5F5F0] group-hover:text-[#D4A843] transition-colors">
                    Smart TV
                  </p>
                </div>
              </a>
            </div>
          </div>

          {/* Stats */}
          <div className="relative z-10 grid grid-cols-3 gap-4 md:gap-6 shrink-0">
            {[
              { value: '50K+', label: 'Downloads' },
              { value: '4.8★', label: 'App Rating' },
              { value: '2K+', label: 'Titles' },
            ].map(({ value, label }) => (
              <div key={label} className="text-center">
                <p className="font-display text-xl sm:text-2xl font-bold text-[#D4A843]">{value}</p>
                <p className="text-xs text-[#606068] mt-0.5">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </section>
  );
}
