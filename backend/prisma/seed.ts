import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding ChristianMovies database...');

  // ─── Plans ────────────────────────────────────────────────────────────────────
  const plans = await Promise.all([
    prisma.plan.upsert({
      where: { slug: 'free' },
      update: {},
      create: {
        name: 'Free',
        slug: 'free',
        description: 'Explore the basics of faith streaming',
        priceMonthly: 0,
        priceYearly: 0,
        currency: 'NGN',
        maxProfiles: 1,
        maxDownloads: 0,
        qualityLimit: 'P480',
        features: ['Access to free titles', 'Standard definition (480p)', 'Watch on 1 device', 'Ads supported'],
        isPopular: false,
        sortOrder: 0,
      },
    }),
    prisma.plan.upsert({
      where: { slug: 'standard' },
      update: {},
      create: {
        name: 'Standard',
        slug: 'standard',
        description: 'Perfect for individuals & families',
        priceMonthly: 150000,
        priceYearly: 1440000,
        currency: 'NGN',
        maxProfiles: 3,
        maxDownloads: 10,
        qualityLimit: 'P1080',
        features: ['Full library access', 'HD streaming (1080p)', 'Watch on 3 devices', 'Download 10 titles', 'No ads', 'New releases', 'African cinema collection'],
        isPopular: true,
        sortOrder: 1,
      },
    }),
    prisma.plan.upsert({
      where: { slug: 'premium' },
      update: {},
      create: {
        name: 'Premium',
        slug: 'premium',
        description: 'Ultimate for churches & large families',
        priceMonthly: 300000,
        priceYearly: 2880000,
        currency: 'NGN',
        maxProfiles: 6,
        maxDownloads: 999,
        qualityLimit: 'K4',
        features: ['Everything in Standard', '4K Ultra HD streaming', 'Watch on 6 devices', 'Unlimited downloads', 'Priority support', 'Early access to new content', 'Watch parties (up to 10)', 'Church channel access'],
        isPopular: false,
        sortOrder: 2,
      },
    }),
  ]);
  console.log(`✅ Created ${plans.length} plans`);

  // ─── Genres ───────────────────────────────────────────────────────────────────
  const genreData = [
    { name: 'Christian Drama',   slug: 'christian-drama',   icon: '🎭' },
    { name: 'Faith & Miracles',  slug: 'faith-miracles',    icon: '✨' },
    { name: 'Evangelism',        slug: 'evangelism',        icon: '🕊️' },
    { name: 'Marriage & Family', slug: 'marriage-family',   icon: '💍' },
    { name: 'Testimonies',       slug: 'testimonies',       icon: '🎙️' },
    { name: 'Deliverance',       slug: 'deliverance',       icon: '🔥' },
    { name: 'Missions',          slug: 'missions',          icon: '🌍' },
    { name: 'Youth',             slug: 'youth',             icon: '🌟' },
    { name: 'Worship',           slug: 'worship',           icon: '🎵' },
    { name: 'Bible Story',       slug: 'bible-story',       icon: '📖' },
    { name: 'Documentary',       slug: 'documentary',       icon: '🎬' },
    { name: 'Animation',         slug: 'animation',         icon: '🎨' },
  ];

  const genres = await Promise.all(
    genreData.map((g) =>
      prisma.genre.upsert({ where: { slug: g.slug }, update: {}, create: g }),
    ),
  );
  console.log(`✅ Created ${genres.length} genres`);

  // ─── Categories ───────────────────────────────────────────────────────────────
  const categoryData = [
    { name: 'Movies',            slug: 'movies',            sortOrder: 0 },
    { name: 'Series',            slug: 'series',            sortOrder: 1 },
    { name: 'Kids Corner',       slug: 'kids',              sortOrder: 2 },
    { name: 'Live Crusades',     slug: 'crusades',          sortOrder: 3 },
    { name: 'Church Services',   slug: 'church-services',   sortOrder: 4 },
    { name: 'Bible Study',       slug: 'bible-study',       sortOrder: 5 },
    { name: 'Gospel Music',      slug: 'gospel-music',      sortOrder: 6 },
    { name: 'African Cinema',    slug: 'african-cinema',    sortOrder: 7 },
    { name: 'Documentaries',     slug: 'documentaries',     sortOrder: 8 },
  ];

  const categories = await Promise.all(
    categoryData.map((c) =>
      prisma.category.upsert({ where: { slug: c.slug }, update: {}, create: c }),
    ),
  );
  console.log(`✅ Created ${categories.length} categories`);

  // ─── Ministries ───────────────────────────────────────────────────────────────
  const ministryData = [
    { name: 'Mount Zion Faith Ministries', country: 'NG', isPartner: true },
    { name: 'Dunamis International Gospel Centre', country: 'NG', isPartner: true },
    { name: 'Living Faith Church Worldwide', country: 'NG', isPartner: true },
    { name: 'Redeemed Christian Church of God', country: 'NG', isPartner: true },
    { name: 'Covenant Nation', country: 'NG', isPartner: true },
    { name: 'Daystar Christian Centre', country: 'NG', isPartner: true },
    { name: 'Winners Chapel', country: 'NG', isPartner: false },
    { name: 'Christ Embassy', country: 'NG', isPartner: false },
  ];

  const ministries = await Promise.all(
    ministryData.map((m) =>
      prisma.ministry.upsert({ where: { name: m.name }, update: {}, create: m }),
    ),
  );
  console.log(`✅ Created ${ministries.length} ministries`);

  // ─── Studios ──────────────────────────────────────────────────────────────────
  const studioData = [
    { name: 'Mount Zion Films', country: 'NG' },
    { name: 'Loveworld Studios', country: 'NG' },
    { name: 'Faith Media Productions', country: 'NG' },
    { name: 'Kingdom Films Africa', country: 'NG' },
    { name: 'Grace Studios', country: 'GH' },
  ];

  const studios = await Promise.all(
    studioData.map((s) =>
      prisma.studio.upsert({ where: { name: s.name }, update: {}, create: s }),
    ),
  );
  console.log(`✅ Created ${studios.length} studios`);

  // ─── Admin User ───────────────────────────────────────────────────────────────
  const adminPassword = await bcrypt.hash('Admin@ChristianMovies2024!', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@christianmovies.com' },
    update: {},
    create: {
      email: 'admin@christianmovies.com',
      password: adminPassword,
      firstName: 'Platform',
      lastName: 'Admin',
      role: 'ADMIN',
      isEmailVerified: true,
    },
  });
  console.log(`✅ Created admin user: ${admin.email}`);

  // ─── Sample Movies ────────────────────────────────────────────────────────────
  const sampleMovies = [
    {
      slug: 'the-covenant-2024',
      title: 'The Covenant',
      description: 'A powerful story of faith, redemption, and the unbreakable promises of God. When a young man loses everything, he discovers that God\'s covenant never fails.',
      releaseYear: 2024,
      duration: 7200,
      rating: 'PG' as const,
      country: 'NG',
      language: 'en',
      isFeatured: true,
      isPremium: false,
      thumbnailUrl: 'https://placehold.co/300x450/0d0d0f/D4A843?text=The+Covenant',
      backdropUrl: 'https://placehold.co/1920x1080/0d0d0f/D4A843?text=The+Covenant',
      averageRating: 4.8,
      totalViews: 125000,
      status: 'PUBLISHED' as const,
      studioId: studios[0].id,
      ministryId: ministries[0].id,
      metaKeywords: ['covenant', 'faith', 'redemption', 'nigeria', 'christian'],
    },
    {
      slug: 'beyond-the-cross',
      title: 'Beyond the Cross',
      description: 'An epic journey through the life of a missionary who carries the gospel to the most unreached communities in Africa.',
      releaseYear: 2023,
      duration: 6300,
      rating: 'G' as const,
      country: 'NG',
      language: 'en',
      isFeatured: true,
      isPremium: true,
      thumbnailUrl: 'https://placehold.co/300x450/0d0d0f/8B1A1A?text=Beyond+The+Cross',
      backdropUrl: 'https://placehold.co/1920x1080/0d0d0f/8B1A1A?text=Beyond+The+Cross',
      averageRating: 4.9,
      totalViews: 98000,
      status: 'PUBLISHED' as const,
      studioId: studios[0].id,
      metaKeywords: ['missionary', 'gospel', 'africa', 'evangelism'],
    },
    {
      slug: 'fire-on-the-altar',
      title: 'Fire on the Altar',
      description: 'When the church faces its greatest spiritual battle, a young pastor must choose between compromise and holy fire. A gripping story of revival.',
      releaseYear: 2023,
      duration: 8100,
      rating: 'PG' as const,
      country: 'NG',
      language: 'en',
      isFeatured: true,
      isPremium: true,
      thumbnailUrl: 'https://placehold.co/300x450/0d0d0f/A07830?text=Fire+On+The+Altar',
      backdropUrl: 'https://placehold.co/1920x1080/0d0d0f/A07830?text=Fire+On+The+Altar',
      averageRating: 4.7,
      totalViews: 87000,
      status: 'PUBLISHED' as const,
      studioId: studios[1].id,
      ministryId: ministries[1].id,
      metaKeywords: ['revival', 'pastor', 'church', 'deliverance', 'holy spirit'],
    },
    {
      slug: 'grace-unending',
      title: 'Grace Unending',
      description: 'Based on a true story. A former drug lord encounters the radical grace of God and transforms his entire community through love and faith.',
      releaseYear: 2024,
      duration: 5400,
      rating: 'PG_13' as const,
      country: 'NG',
      language: 'en',
      isFeatured: false,
      isPremium: false,
      thumbnailUrl: 'https://placehold.co/300x450/111115/D4A843?text=Grace+Unending',
      backdropUrl: 'https://placehold.co/1920x1080/111115/D4A843?text=Grace+Unending',
      averageRating: 4.6,
      totalViews: 72000,
      status: 'PUBLISHED' as const,
      studioId: studios[2].id,
      metaKeywords: ['grace', 'testimony', 'transformation', 'true story'],
    },
    {
      slug: 'the-last-prayer',
      title: 'The Last Prayer',
      description: 'A terminally ill pastor\'s final months become the most powerful season of ministry his church has ever witnessed. Faith that moves mountains.',
      releaseYear: 2023,
      duration: 6900,
      rating: 'PG' as const,
      country: 'GH',
      language: 'en',
      isFeatured: false,
      isPremium: true,
      thumbnailUrl: 'https://placehold.co/300x450/111115/606068?text=The+Last+Prayer',
      backdropUrl: 'https://placehold.co/1920x1080/111115/606068?text=The+Last+Prayer',
      averageRating: 4.9,
      totalViews: 61000,
      status: 'PUBLISHED' as const,
      studioId: studios[4].id,
      metaKeywords: ['prayer', 'faith', 'healing', 'pastor', 'ghana'],
    },
    {
      slug: 'roots-of-righteousness',
      title: 'Roots of Righteousness',
      description: 'Three generations of a Nigerian family navigate faith, modernity, and the timeless values of God\'s word in a changing Africa.',
      releaseYear: 2024,
      duration: 7800,
      rating: 'PG' as const,
      country: 'NG',
      language: 'en',
      isFeatured: false,
      isPremium: true,
      thumbnailUrl: 'https://placehold.co/300x450/111115/8B1A1A?text=Roots+of+Righteousness',
      backdropUrl: 'https://placehold.co/1920x1080/111115/8B1A1A?text=Roots+of+Righteousness',
      averageRating: 4.5,
      totalViews: 54000,
      status: 'PUBLISHED' as const,
      studioId: studios[3].id,
      metaKeywords: ['family', 'nigeria', 'generations', 'values', 'righteousness'],
    },
  ];

  let movieCount = 0;
  for (const movieData of sampleMovies) {
    const { studioId, ministryId, metaKeywords, ...rest } = movieData;
    const movie = await prisma.movie.upsert({
      where: { slug: movieData.slug },
      update: {},
      create: {
        ...rest,
        metaKeywords,
        studioId,
        ministryId,
        genres: {
          create: [
            { genre: { connect: { slug: 'christian-drama' } } },
            { genre: { connect: { slug: 'faith-miracles' } } },
          ],
        },
        categories: {
          create: [
            { category: { connect: { slug: 'movies' } } },
            { category: { connect: { slug: 'african-cinema' } } },
          ],
        },
      },
    });
    movieCount++;
  }
  console.log(`✅ Created ${movieCount} sample movies`);

  // ─── Live Streams (sample) ────────────────────────────────────────────────────
  await prisma.liveStream.upsert({
    where: { rtmpKey: 'dunamis-sunday-service' },
    update: {},
    create: {
      title: 'Dunamis Sunday Service',
      description: 'Join us live for our Spirit-filled Sunday worship service.',
      ministryId: ministries[1].id,
      rtmpKey: 'dunamis-sunday-service',
      thumbnailUrl: 'https://placehold.co/640x360/0d0d0f/D4A843?text=Live+Service',
      chatEnabled: true,
      scheduledAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    },
  });
  console.log('✅ Created sample live stream');

  console.log('\n🎉 Seeding complete!');
  console.log('   Admin: admin@christianmovies.com');
  console.log('   Password: Admin@ChristianMovies2024!');
}

main()
  .catch((e) => { console.error('❌ Seed error:', e); process.exit(1); })
  .finally(() => prisma.$disconnect());
