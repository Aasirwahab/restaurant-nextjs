import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';

const isAdmin = createRouteMatcher(['/admin(.*)']);

// Signing in is checked here; roles are checked again in every admin page and action.
export default clerkMiddleware(async (auth, request) => {
  if (isAdmin(request)) await auth.protect();
});

// Only staff areas run through Clerk; the public site stays static.
export const config = { matcher: ['/admin/:path*', '/sign-in/:path*', '/sign-up/:path*'] };
