import type { Metadata } from 'next';
import { TrackBooking } from '@/components/track-booking';

export const metadata: Metadata = { title: 'Check my booking', description: 'See the status of your table request at The Wok, or cancel it.', alternates: { canonical: '/my-booking' }, robots: { index: false } };

export default async function MyBooking({ searchParams }: { searchParams: Promise<{ ref?: string }> }) {
 const { ref } = await searchParams;
 return <main id="main" className="track section"><p className="eyebrow">Your table</p><h1>Check my booking.</h1>
  <p className="track-intro">Enter the reference we gave you and the phone number you booked with.</p>
  <TrackBooking initialRef={/^WOK-[0-9A-Fa-f]{8}$/.test(ref ?? '') ? ref!.toUpperCase() : ''}/></main>;
}
