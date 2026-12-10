import 'server-only';
import { cache } from 'react';
import { clerkClient, currentUser } from '@clerk/nextjs/server';

export type Role = 'owner' | 'staff';
export type Staff = { id: string; name: string; email: string; role: Role | null };

export const isRole = (value: unknown): value is Role => value === 'owner' || value === 'staff';

/** Emails in OWNER_EMAILS become owners the first time they sign in with a verified address. */
const ownerEmails = () => (process.env.OWNER_EMAILS || '').split(',').map(e => e.trim().toLowerCase()).filter(Boolean);

/** The signed-in person and their role, or null when nobody is signed in. Cached per request. */
export const getStaff = cache(async (): Promise<Staff | null> => {
  const user = await currentUser();
  if (!user) return null;
  const address = user.primaryEmailAddress;
  const email = address?.emailAddress ?? '';
  let role = isRole(user.publicMetadata.role) ? user.publicMetadata.role : null;
  if (!role && address?.verification?.status === 'verified' && ownerEmails().includes(email.toLowerCase())) {
    role = 'owner';
    const client = await clerkClient();
    await client.users.updateUserMetadata(user.id, { publicMetadata: { role } });
  }
  return { id: user.id, name: user.fullName || email, email, role };
});

/** For admin pages: the staff member if they have one of the roles, else null (the admin layout explains why). */
export async function staffWithRole(...roles: Role[]) {
  const staff = await getStaff();
  return staff?.role && roles.includes(staff.role) ? staff as Staff & { role: Role } : null;
}

/** For server actions: throws unless the signed-in person has one of the roles. */
export async function requireRole(...roles: Role[]): Promise<Staff & { role: Role }> {
  const staff = await getStaff();
  if (!staff?.role || !roles.includes(staff.role)) throw new Error('You do not have permission to do this.');
  return staff as Staff & { role: Role };
}
