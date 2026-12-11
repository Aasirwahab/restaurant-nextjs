'use server';
import { revalidatePath } from 'next/cache';
import { headers } from 'next/headers';
import { clerkClient } from '@clerk/nextjs/server';
import { isClerkAPIResponseError } from '@clerk/nextjs/errors';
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

export type InviteState = { error?: string; sent?: string };

const clerkMessage = (error: unknown) => {
  if (!isClerkAPIResponseError(error)) throw error;
  return error.errors[0]?.longMessage || error.errors[0]?.message || 'Something went wrong. Try again.';
};

/** Email an invitation that gives the person this role when they join. Owner only. */
export async function inviteStaff(_: InviteState, form: FormData): Promise<InviteState> {
  await requireRole('owner');
  const email = String(form.get('email') ?? '').trim().toLowerCase();
  const role = String(form.get('role') ?? '');
  if (!email) return { error: 'Enter an email address.' };
  if (!isRole(role)) return { error: 'Unknown role.' };
  const client = await clerkClient();
  try {
    await client.invitations.createInvitation({ emailAddress: email, publicMetadata: { role }, redirectUrl: `${(await headers()).get('origin')}/sign-up` });
  } catch (error) {
    return { error: clerkMessage(error) };
  }
  revalidatePath('/admin/staff');
  return { sent: email };
}

/** Cancel an invitation that has not been accepted yet. Owner only. */
export async function cancelInvite(invitationId: string): Promise<{ error?: string }> {
  await requireRole('owner');
  const client = await clerkClient();
  try {
    await client.invitations.revokeInvitation(invitationId);
  } catch (error) {
    return { error: clerkMessage(error) };
  }
  revalidatePath('/admin/staff');
  return {};
}
