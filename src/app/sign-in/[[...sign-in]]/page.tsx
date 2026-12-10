import type { Metadata } from 'next';
import { ClerkProvider, SignIn } from '@clerk/nextjs';

export const metadata: Metadata = { title: 'Staff sign in', robots: { index: false } };
export default function SignInPage() {
 return <ClerkProvider><main className="min-h-screen grid place-items-center bg-stone-100 p-4"><SignIn forceRedirectUrl="/admin"/></main></ClerkProvider>;
}
