import 'next-auth';
import 'next-auth/jwt';

declare module 'next-auth' {
  interface Session {
    accessToken?: string;
    error?: string;
    user: {
      id: string;
      name?: string | null;
      email?: string | null;
      image?: string | null;
      role?: string;
      isPremium?: boolean;
    };
  }

  interface User {
    id: string;
    accessToken?: string;
    refreshToken?: string;
    role?: string;
    isPremium?: boolean;
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id?: string;
    accessToken?: string;
    refreshToken?: string;
    accessTokenExpires?: number;
    role?: string;
    isPremium?: boolean;
    error?: string;
  }
}
