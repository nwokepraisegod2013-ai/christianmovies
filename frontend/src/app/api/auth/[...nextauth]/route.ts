import NextAuth, { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import GoogleProvider from 'next-auth/providers/google';
import AppleProvider from 'next-auth/providers/apple';

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;
        try {
          const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              email: credentials.email,
              password: credentials.password,
            }),
          });
          if (!res.ok) return null;
          const { data } = await res.json();
          return {
            id: data.user.id,
            email: data.user.email,
            name: `${data.user.firstName} ${data.user.lastName}`,
            image: data.user.avatarUrl,
            accessToken: data.accessToken,
            refreshToken: data.refreshToken,
            role: data.user.role,
            isPremium: !!data.user.subscription,
          };
        } catch {
          return null;
        }
      },
    }),

    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      authorization: { params: { access_type: 'offline', prompt: 'consent' } },
    }),

    AppleProvider({
      clientId: process.env.APPLE_CLIENT_ID!,
      clientSecret: process.env.APPLE_CLIENT_SECRET!,
    }),
  ],

  callbacks: {
    async signIn({ user, account }) {
      // For OAuth providers, register/login via backend
      if (account?.provider === 'google' || account?.provider === 'apple') {
        try {
          const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/oauth`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              provider: account.provider,
              providerId: account.providerAccountId,
              email: user.email,
              name: user.name,
              avatarUrl: user.image,
              idToken: account.id_token,
            }),
          });
          if (!res.ok) return false;
          const { data } = await res.json();
          // Attach tokens to user object for jwt callback
          (user as Record<string, unknown>).accessToken = data.accessToken;
          (user as Record<string, unknown>).refreshToken = data.refreshToken;
          (user as Record<string, unknown>).role = data.user.role;
          (user as Record<string, unknown>).isPremium = !!data.user.subscription;
          (user as Record<string, unknown>).id = data.user.id;
        } catch {
          return false;
        }
      }
      return true;
    },

    async jwt({ token, user, trigger, session }) {
      // Initial sign in — copy user fields into token
      if (user) {
        token.id = user.id;
        token.accessToken = (user as Record<string, unknown>).accessToken as string;
        token.refreshToken = (user as Record<string, unknown>).refreshToken as string;
        token.role = (user as Record<string, unknown>).role as string;
        token.isPremium = (user as Record<string, unknown>).isPremium as boolean;
        token.accessTokenExpires = Date.now() + 15 * 60 * 1000; // 15 min
      }

      // Session update trigger (e.g., after subscription change)
      if (trigger === 'update' && session?.isPremium !== undefined) {
        token.isPremium = session.isPremium;
      }

      // Token still valid
      if (Date.now() < (token.accessTokenExpires as number)) return token;

      // Refresh token
      return await refreshAccessToken(token);
    },

    async session({ session, token }) {
      session.user.id = token.id as string;
      session.accessToken = token.accessToken as string;
      session.user.role = token.role as string;
      session.user.isPremium = token.isPremium as boolean;
      session.error = token.error as string | undefined;
      return session;
    },
  },

  pages: {
    signIn: '/auth/login',
    error: '/auth/error',
    newUser: '/onboarding',
  },

  session: { strategy: 'jwt', maxAge: 30 * 24 * 60 * 60 }, // 30 days

  secret: process.env.NEXTAUTH_SECRET,

  debug: process.env.NODE_ENV === 'development',
};

// ─── Token Refresh ────────────────────────────────────────────────────────────

async function refreshAccessToken(token: Record<string, unknown>) {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: token.refreshToken }),
    });

    if (!res.ok) throw new Error('RefreshFailed');

    const { data } = await res.json();
    return {
      ...token,
      accessToken: data.accessToken,
      accessTokenExpires: Date.now() + 15 * 60 * 1000,
      refreshToken: data.refreshToken ?? token.refreshToken,
    };
  } catch {
    return { ...token, error: 'RefreshAccessTokenError' };
  }
}

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
