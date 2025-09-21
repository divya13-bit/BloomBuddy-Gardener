import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import { dbConnect } from '@/lib/db';
import User from '@/models/User';
import bcrypt from 'bcryptjs';

export const authOptions = {
  session: { strategy: 'jwt' },
  providers: [
    Credentials({
      name: 'Credentials',
      credentials: { email: {}, password: {} },
      async authorize(credentials) {
        await dbConnect();
        const user = await User.findOne({ email: credentials.email });
        if (!user) return null;
        const ok = await bcrypt.compare(credentials.password, user.password);
        if (!ok) return null;
        return {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          roleName: user.roleName || 'Customer',
          nurseryId: user.nurseryId || null,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.roleName = user.roleName;
        token.nurseryId = user.nurseryId;
      }
      return token;
    },
    async session({ session, token }) {
      session.user.roleName = token.roleName;
      session.user.nurseryId = token.nurseryId;
      return session;
    },
  },
  pages: {}, // use built-in
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
