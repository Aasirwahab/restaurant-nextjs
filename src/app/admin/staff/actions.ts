'use server';
import { revalidatePath } from 'next/cache';
import { clerkClient } from '@clerk/nextjs/server';
import { isRole, requireRole } from '@/lib/staff';

/** Give a user the owner or staff role, or remove access (role ''). Owner only. */
export async function setRole(userId: string, role: string): Promise<{ error?: string }> {
  const me = await requireRole('owner');
  if (role !== '' && !isRole(role)) return { error: 'Unknown role.' };
  if (userId === me.id && role !== 'owner') return { error: 'You cannot remove your own owner role. Ask another owner to do it.' };
  const client = await clerkClient();
  await client.users.updateUserMetadata(userId, { publicMetadata: { role: role || null } });
  revalidatePath('/admin/staff');
  return {};
}
