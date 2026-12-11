import type { Metadata } from 'next';
import { ClerkProvider, SignUp } from '@clerk/nextjs';

// Invitation links land here. Sign-up is invite-only, so it does nothing without one.
export const metadata: Metadata = { title: 'Join the team', robots: { index: false } };
export default function SignUpPage() {
 return <ClerkProvider><main className="min-h-screen grid place-items-center bg-stone-100 p-4"><SignUp forceRedirectUrl="/admin" signInUrl="/sign-in"/></main></ClerkProvider>;
}
