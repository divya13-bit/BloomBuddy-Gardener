import { withAuth } from 'next-auth/middleware';

export default withAuth({
  callbacks: {
    authorized: ({ token, req }) => {
      const { pathname } = req.nextUrl;
      if (pathname.startsWith('/nursery')) return token?.roleName === 'NurseryOwner';
      if (pathname.startsWith('/orders') || pathname.startsWith('/subscriptions') || pathname.startsWith('/cart')) return !!token;
      return true;
    },
  },
});

export const config = { matcher: ['/nursery/:path*', '/orders', '/subscriptions', '/cart'] };
