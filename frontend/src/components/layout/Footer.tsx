import Link from 'next/link';
import { Play, Youtube, Twitter, Facebook, Instagram } from 'lucide-react';

const FOOTER_LINKS = {
  Platform: [
    { href: '/browse', label: 'Browse All' },
    { href: '/movies', label: 'Movies' },
    { href: '/series', label: 'Series' },
    { href: '/live', label: 'Live Streaming' },
    { href: '/kids', label: "Kids' Corner" },
    { href: '/download', label: 'Download App' },
  ],
  Categories: [
    { href: '/categories/drama', label: 'Christian Drama' },
    { href: '/categories/miracles', label: 'Faith & Miracles' },
    { href: '/categories/marriage', label: 'Marriage & Family' },
    { href: '/categories/evangelism', label: 'Evangelism' },
    { href: '/categories/testimonies', label: 'Testimonies' },
    { href: '/categories/worship', label: 'Worship Concerts' },
  ],
  Company: [
    { href: '/about', label: 'About Us' },
    { href: '/ministries', label: 'Ministry Partners' },
    { href: '/content-submission', label: 'Submit Content' },
    { href: '/careers', label: 'Careers' },
    { href: '/press', label: 'Press' },
    { href: '/contact', label: 'Contact' },
  ],
  Support: [
    { href: '/help', label: 'Help Center' },
    { href: '/pricing', label: 'Pricing & Plans' },
    { href: '/privacy', label: 'Privacy Policy' },
    { href: '/terms', label: 'Terms of Service' },
    { href: '/copyright', label: 'Copyright Info' },
    { href: '/cookies', label: 'Cookie Policy' },
  ],
};

const SOCIAL_LINKS = [
  { href: 'https://youtube.com/@christianmovies', icon: Youtube, label: 'YouTube' },
  { href: 'https://twitter.com/christianmovies', icon: Twitter, label: 'Twitter' },
  { href: 'https://facebook.com/christianmovies', icon: Facebook, label: 'Facebook' },
  { href: 'https://instagram.com/christianmovies', icon: Instagram, label: 'Instagram' },
];

const PAYMENT_LOGOS = ['Visa', 'Mastercard', 'Paystack', 'Stripe', 'Flutterwave'];

export function Footer() {
  return (
    <footer className="relative mt-24 border-t border-[rgba(255,255,255,0.06)]">
      {/* Top glow line */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-px bg-gradient-to-r from-transparent via-[rgba(212,168,67,0.4)] to-transparent" />

      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main footer content */}
        <div className="py-16 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-10">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="flex items-center gap-2.5 mb-5">
              <div className="relative w-9 h-9">
                <div className="absolute inset-0 bg-gradient-to-br from-[#D4A843] to-[#8B1A1A] rounded-xl" />
                <Play className="absolute inset-0 m-auto w-4.5 h-4.5 text-white fill-white" />
              </div>
              <span className="font-display font-bold text-base tracking-wide text-gold-gradient">
                ChristianMovies
              </span>
            </Link>
            <p className="text-sm text-[#606068] leading-relaxed mb-5 max-w-xs">
              The premier streaming platform for African and global Christian faith content. Stream
              truth, live faith.
            </p>

            {/* Social Links */}
            <div className="flex items-center gap-2">
              {SOCIAL_LINKS.map(({ href, icon: Icon, label }) => (
                <a
                  key={href}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="w-8 h-8 glass-light rounded-lg flex items-center justify-center text-[#606068] hover:text-[#D4A843] hover:border-[rgba(212,168,67,0.3)] transition-all"
                >
                  <Icon className="w-3.5 h-3.5" />
                </a>
              ))}
            </div>
          </div>

          {/* Nav Columns */}
          {Object.entries(FOOTER_LINKS).map(([section, links]) => (
            <div key={section}>
              <h4 className="font-display text-xs font-semibold text-[#D4A843] uppercase tracking-widest mb-4">
                {section}
              </h4>
              <ul className="space-y-2.5">
                {links.map(({ href, label }) => (
                  <li key={href}>
                    <Link
                      href={href}
                      className="text-sm text-[#606068] hover:text-[#A0A0A8] transition-colors"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="py-6 border-t border-[rgba(255,255,255,0.05)] flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-[#404048]">
            © {new Date().getFullYear()} ChristianMovies Ltd. All rights reserved.
          </p>

          {/* Payment Methods */}
          <div className="flex items-center gap-3">
            <span className="text-xs text-[#404048] mr-1">We accept:</span>
            {PAYMENT_LOGOS.map((name) => (
              <span
                key={name}
                className="px-2 py-0.5 text-[0.6rem] font-semibold text-[#606068] border border-[rgba(255,255,255,0.08)] rounded"
              >
                {name}
              </span>
            ))}
          </div>

          <p className="text-xs text-[#404048]">
            Made with faith in Nigeria 🇳🇬 & beyond
          </p>
        </div>
      </div>
    </footer>
  );
}
