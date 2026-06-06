'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter, usePathname } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, Bell, ChevronDown, User, Settings, Heart,
  Download, LogOut, Menu, X, Play, Crown, Tv, Radio
} from 'lucide-react';
import { cn, getInitials } from '@/lib/utils';
import { useSearch } from '@/hooks/useSearch';
import { useNotifications } from '@/hooks/useNotifications';

const NAV_LINKS = [
  { href: '/browse', label: 'Browse' },
  { href: '/movies', label: 'Movies' },
  { href: '/series', label: 'Series' },
  { href: '/live', label: 'Live', icon: Radio, badge: 'LIVE' },
  { href: '/categories', label: 'Categories' },
  { href: '/kids', label: 'Kids' },
];

export function Header() {
  const { data: session } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const { query, setQuery, results, isLoading: searchLoading } = useSearch();
  const { unreadCount } = useNotifications();

  // Detect scroll
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Focus search on open
  useEffect(() => {
    if (searchOpen) setTimeout(() => searchRef.current?.focus(), 100);
  }, [searchOpen]);

  // Close dropdowns on route change
  useEffect(() => {
    setMobileOpen(false);
    setProfileOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  return (
    <>
      <header
        className={cn(
          'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
          scrolled
            ? 'glass border-b border-[rgba(255,255,255,0.06)] py-3'
            : 'bg-gradient-to-b from-[rgba(8,8,8,0.9)] to-transparent py-5',
        )}
      >
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
              <div className="relative w-8 h-8">
                <div className="absolute inset-0 bg-gradient-to-br from-[#D4A843] to-[#8B1A1A] rounded-lg opacity-90" />
                <Play className="absolute inset-0 m-auto w-4 h-4 text-white fill-white" />
              </div>
              <span className="font-display font-bold text-lg tracking-wide text-gold-gradient hidden sm:block">
                ChristianMovies
              </span>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden lg:flex items-center gap-1">
              {NAV_LINKS.map(({ href, label, icon: Icon, badge }) => (
                <Link
                  key={href}
                  href={href}
                  className={cn(
                    'flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium transition-all duration-150',
                    pathname === href || pathname.startsWith(href + '/')
                      ? 'text-[#D4A843] bg-[rgba(212,168,67,0.08)]'
                      : 'text-[#A0A0A8] hover:text-[#F5F5F0] hover:bg-[rgba(255,255,255,0.05)]',
                  )}
                >
                  {Icon && <Icon className="w-3.5 h-3.5" />}
                  {label}
                  {badge && (
                    <span className="px-1.5 py-0.5 bg-[#C0392B] text-white text-[0.55rem] font-bold rounded-sm tracking-wider">
                      {badge}
                    </span>
                  )}
                </Link>
              ))}
            </nav>

            {/* Right Controls */}
            <div className="flex items-center gap-1 sm:gap-2">
              {/* Search */}
              <button
                onClick={() => setSearchOpen(true)}
                className="btn-ghost p-2 rounded-lg"
                aria-label="Search"
              >
                <Search className="w-5 h-5" />
              </button>

              {session ? (
                <>
                  {/* Notifications */}
                  <button className="btn-ghost p-2 rounded-lg relative" aria-label="Notifications">
                    <Bell className="w-5 h-5" />
                    {unreadCount > 0 && (
                      <span className="absolute top-1 right-1 w-2 h-2 bg-[#D4A843] rounded-full animate-pulse-gold" />
                    )}
                  </button>

                  {/* Profile Dropdown */}
                  <div className="relative">
                    <button
                      onClick={() => setProfileOpen(!profileOpen)}
                      className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-lg hover:bg-[rgba(255,255,255,0.06)] transition-colors"
                    >
                      <div className="w-8 h-8 rounded-full overflow-hidden bg-gradient-to-br from-[#D4A843] to-[#8B1A1A] flex items-center justify-center text-xs font-bold text-white shrink-0">
                        {session.user?.image ? (
                          <Image
                            src={session.user.image}
                            alt="Avatar"
                            width={32}
                            height={32}
                            className="object-cover"
                          />
                        ) : (
                          getInitials(
                            session.user?.name?.split(' ')[0] ?? 'U',
                            session.user?.name?.split(' ')[1] ?? 'S',
                          )
                        )}
                      </div>
                      <ChevronDown
                        className={cn(
                          'w-3.5 h-3.5 text-[#A0A0A8] transition-transform hidden sm:block',
                          profileOpen && 'rotate-180',
                        )}
                      />
                    </button>

                    <AnimatePresence>
                      {profileOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: -8, scale: 0.96 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: -8, scale: 0.96 }}
                          transition={{ duration: 0.15 }}
                          className="absolute right-0 top-full mt-2 w-56 glass rounded-xl overflow-hidden border border-[rgba(255,255,255,0.08)] z-50"
                        >
                          {/* User Info */}
                          <div className="px-4 py-3 border-b border-[rgba(255,255,255,0.06)]">
                            <p className="text-sm font-medium text-[#F5F5F0] truncate">
                              {session.user?.name}
                            </p>
                            <p className="text-xs text-[#606068] truncate">{session.user?.email}</p>
                            {session.user && 'isPremium' in session.user && session.user.isPremium && (
                              <span className="badge badge-gold mt-1.5">
                                <Crown className="w-2.5 h-2.5 mr-1" />
                                Premium
                              </span>
                            )}
                          </div>

                          {/* Menu Items */}
                          <div className="py-1.5">
                            {[
                              { href: '/profile', icon: User, label: 'My Profile' },
                              { href: '/watchlist', icon: Heart, label: 'Watchlist' },
                              { href: '/downloads', icon: Download, label: 'Downloads' },
                              { href: '/profile/settings', icon: Settings, label: 'Settings' },
                            ].map(({ href, icon: Icon, label }) => (
                              <Link
                                key={href}
                                href={href}
                                className="flex items-center gap-3 px-4 py-2.5 text-sm text-[#A0A0A8] hover:text-[#F5F5F0] hover:bg-[rgba(255,255,255,0.05)] transition-colors"
                              >
                                <Icon className="w-4 h-4" />
                                {label}
                              </Link>
                            ))}
                          </div>

                          <div className="py-1.5 border-t border-[rgba(255,255,255,0.06)]">
                            <button
                              onClick={() => signOut({ callbackUrl: '/' })}
                              className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-[#A0A0A8] hover:text-[#ff6b6b] hover:bg-[rgba(192,57,43,0.08)] transition-colors"
                            >
                              <LogOut className="w-4 h-4" />
                              Sign Out
                            </button>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </>
              ) : (
                <div className="flex items-center gap-2">
                  <Link href="/auth/login" className="btn-ghost text-sm px-3 py-2 hidden sm:flex">
                    Sign In
                  </Link>
                  <Link href="/auth/register" className="btn-primary text-sm px-4 py-2">
                    Start Free Trial
                  </Link>
                </div>
              )}

              {/* Mobile Menu Toggle */}
              <button
                onClick={() => setMobileOpen(!mobileOpen)}
                className="btn-ghost p-2 lg:hidden"
                aria-label="Toggle menu"
              >
                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="lg:hidden border-t border-[rgba(255,255,255,0.06)] overflow-hidden"
            >
              <nav className="px-4 py-3 flex flex-col gap-1">
                {NAV_LINKS.map(({ href, label, icon: Icon, badge }) => (
                  <Link
                    key={href}
                    href={href}
                    className={cn(
                      'flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors',
                      pathname === href
                        ? 'text-[#D4A843] bg-[rgba(212,168,67,0.08)]'
                        : 'text-[#A0A0A8] hover:text-[#F5F5F0] hover:bg-[rgba(255,255,255,0.05)]',
                    )}
                  >
                    {Icon && <Icon className="w-4 h-4" />}
                    {label}
                    {badge && (
                      <span className="px-1.5 py-0.5 bg-[#C0392B] text-white text-[0.55rem] font-bold rounded-sm tracking-wider">
                        {badge}
                      </span>
                    )}
                  </Link>
                ))}
                {!session && (
                  <Link
                    href="/auth/login"
                    className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-[#A0A0A8] hover:text-[#F5F5F0]"
                  >
                    Sign In
                  </Link>
                )}
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Search Overlay */}
      <AnimatePresence>
        {searchOpen && (
          <SearchOverlay
            ref={searchRef}
            query={query}
            setQuery={setQuery}
            results={results}
            isLoading={searchLoading}
            onClose={() => { setSearchOpen(false); setQuery(''); }}
          />
        )}
      </AnimatePresence>

      {/* Overlay for dropdowns */}
      {(profileOpen || mobileOpen) && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => { setProfileOpen(false); setMobileOpen(false); }}
        />
      )}
    </>
  );
}

// ─── Search Overlay ───────────────────────────────────────────────────────────

import { forwardRef } from 'react';
import type { Movie } from '@/types';

interface SearchOverlayProps {
  query: string;
  setQuery: (q: string) => void;
  results: { movies: Movie[] } | null;
  isLoading: boolean;
  onClose: () => void;
}

const SearchOverlay = forwardRef<HTMLInputElement, SearchOverlayProps>(
  ({ query, setQuery, results, isLoading, onClose }, ref) => {
    const router = useRouter();

    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (query.trim()) {
        router.push(`/search?q=${encodeURIComponent(query.trim())}`);
        onClose();
      }
    };

    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[60] bg-[rgba(8,8,8,0.92)] backdrop-blur-xl flex flex-col items-center pt-24 px-4"
        onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      >
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.05 }}
          className="w-full max-w-2xl"
        >
          <form onSubmit={handleSubmit} className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#606068]" />
            <input
              ref={ref}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search movies, series, pastors, themes…"
              className="input-glass pl-12 pr-12 py-4 text-base rounded-xl"
            />
            <button
              type="button"
              onClick={onClose}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-[#606068] hover:text-[#F5F5F0] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </form>

          {/* Results */}
          {query.length >= 2 && (
            <div className="mt-4 glass rounded-xl overflow-hidden">
              {isLoading ? (
                <div className="flex items-center gap-3 px-4 py-4">
                  <div className="w-5 h-5 border-2 border-[#D4A843] border-t-transparent rounded-full animate-spin" />
                  <span className="text-sm text-[#A0A0A8]">Searching…</span>
                </div>
              ) : results?.movies?.length ? (
                <div>
                  <p className="px-4 py-2.5 text-xs font-semibold text-[#606068] uppercase tracking-wider border-b border-[rgba(255,255,255,0.06)]">
                    Movies
                  </p>
                  {results.movies.slice(0, 6).map((movie) => (
                    <Link
                      key={movie.id}
                      href={`/movies/${movie.slug}`}
                      onClick={onClose}
                      className="flex items-center gap-3 px-4 py-3 hover:bg-[rgba(255,255,255,0.05)] transition-colors"
                    >
                      <div className="w-10 h-14 rounded-md overflow-hidden bg-[#111115] shrink-0">
                        <Image
                          src={movie.thumbnailUrl}
                          alt={movie.title}
                          width={40}
                          height={56}
                          className="object-cover w-full h-full"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#F5F5F0] truncate">{movie.title}</p>
                        <p className="text-xs text-[#606068]">
                          {movie.releaseYear} · {movie.genres[0]?.name}
                        </p>
                      </div>
                      {movie.isPremium && (
                        <Crown className="w-3.5 h-3.5 text-[#D4A843] ml-auto shrink-0" />
                      )}
                    </Link>
                  ))}
                  {results.movies.length > 6 && (
                    <Link
                      href={`/search?q=${encodeURIComponent(query)}`}
                      onClick={onClose}
                      className="flex items-center justify-center px-4 py-3 text-sm text-[#D4A843] hover:bg-[rgba(212,168,67,0.06)] transition-colors border-t border-[rgba(255,255,255,0.06)]"
                    >
                      See all {results.movies.length} results →
                    </Link>
                  )}
                </div>
              ) : (
                <div className="px-4 py-6 text-center text-sm text-[#606068]">
                  No results found for &ldquo;{query}&rdquo;
                </div>
              )}
            </div>
          )}

          {/* Quick Links */}
          {!query && (
            <div className="mt-6">
              <p className="text-xs font-semibold text-[#606068] uppercase tracking-wider mb-3">
                Popular Searches
              </p>
              <div className="flex flex-wrap gap-2">
                {['Mount Zion Films', 'Miracles', 'Marriage', 'Youth', 'Testimonies', 'Crusade'].map(
                  (term) => (
                    <button
                      key={term}
                      onClick={() => setQuery(term)}
                      className="px-3.5 py-1.5 glass-light rounded-full text-sm text-[#A0A0A8] hover:text-[#D4A843] hover:border-[rgba(212,168,67,0.3)] transition-all"
                    >
                      {term}
                    </button>
                  ),
                )}
              </div>
            </div>
          )}
        </motion.div>
      </motion.div>
    );
  },
);

SearchOverlay.displayName = 'SearchOverlay';
