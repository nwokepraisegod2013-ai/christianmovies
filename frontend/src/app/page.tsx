import { Suspense } from 'react';
import { Metadata } from 'next';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Hero } from '@/components/home/Hero';
import { MovieRow } from '@/components/movies/MovieRow';
import { CategoryGrid } from '@/components/home/CategoryGrid';
import { LiveBanner } from '@/components/home/LiveBanner';
import { MinistryPartners } from '@/components/home/MinistryPartners';
import { PricingSection } from '@/components/home/PricingSection';
import { TestimonialSection } from '@/components/home/TestimonialSection';
import { AppDownloadBanner } from '@/components/home/AppDownloadBanner';
import {
  getFeaturedMovies,
  getTrendingMovies,
  getNewReleases,
  getTop10Movies,
  getAfricanChristianMovies,
  getLiveStreams,
  getCategories,
} from '@/lib/queries';

export const metadata: Metadata = {
  title: 'ChristianMovies — Stream Faith. Live Truth.',
};

export const revalidate = 300; // ISR every 5 minutes

export default async function HomePage() {
  // Parallel data fetching
  const [
    featuredMovies,
    trendingMovies,
    newReleases,
    top10,
    africanMovies,
    liveStreams,
    categories,
  ] = await Promise.all([
    getFeaturedMovies(),
    getTrendingMovies(),
    getNewReleases(),
    getTop10Movies(),
    getAfricanChristianMovies(),
    getLiveStreams(),
    getCategories(),
  ]);

  return (
    <div className="min-h-screen bg-[#080808]">
      <Header />

      <main>
        {/* Hero */}
        <Hero featuredMovies={featuredMovies} />

        {/* Live Banner */}
        {liveStreams.length > 0 && (
          <div className="mt-8 max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
            <LiveBanner streams={liveStreams} />
          </div>
        )}

        {/* Content Rows */}
        <div className="mt-10 space-y-12">
          <MovieRow
            title="Trending Now"
            subtitle="Most watched this week"
            movies={trendingMovies}
            viewAllHref="/browse?sort=trending"
          />

          <MovieRow
            title="Top 10 in Nigeria"
            movies={top10}
            viewAllHref="/browse?sort=top10"
            showIndex
            size="lg"
          />

          <MovieRow
            title="New Releases"
            subtitle="Fresh faith content"
            movies={newReleases}
            viewAllHref="/browse?sort=newest"
          />

          {/* Category Grid */}
          <section className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between mb-6">
              <div>
                <h2 className="font-display text-xl font-semibold text-[#F5F5F0]">
                  Browse by Category
                </h2>
                <p className="text-sm text-[#606068] mt-0.5">
                  Find what speaks to your soul
                </p>
              </div>
            </div>
            <CategoryGrid categories={categories} />
          </section>

          <MovieRow
            title="African Christian Cinema"
            subtitle="Celebrating faith from the motherland"
            movies={africanMovies}
            viewAllHref="/browse?region=africa"
            size="md"
          />

          {/* Ministry Partners */}
          <MinistryPartners />

          {/* Pricing */}
          <PricingSection />

          {/* Testimonials */}
          <TestimonialSection />

          {/* App Download */}
          <AppDownloadBanner />
        </div>
      </main>

      <Footer />
    </div>
  );
}
