import type { Metadata } from 'next';
import { Archivo, Anton } from 'next/font/google';
import Link from 'next/link';
import { site } from '@/content/site';
import './globals.css';
import './reference.css';
const archivo = Archivo({ subsets: ['latin'], variable: '--font-body', display: 'swap' });
const anton = Anton({ weight: '400', subsets: ['latin'], variable: '--font-display', display: 'swap' });
export const metadata: Metadata = { metadataBase: new URL(site.url), title: { default: 'The Wok — Chinese Kitchen by the Sea', template: '%s | The Wok' }, description: site.description, openGraph: { title: 'The Wok — Chinese Kitchen by the Sea', description: site.description, type: 'website' }, robots: { index: process.env.NODE_ENV === 'production' && !site.url.includes('localhost'), follow: true } };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
 return <html lang="en"><body className={`${archivo.variable} ${anton.variable}`}><a className="skip-link" href="#main">Skip to content</a><header className="header"><Link href="/" className="logo" aria-label="The Wok home"><small>THE</small>W<span>◒</span>K</Link><nav aria-label="Main navigation"><Link href="/">Home</Link><Link href="/#cocktails">Cocktails</Link><Link href="/menu">Menu</Link><Link href="/#kitchen">Kitchen</Link></nav><Link className="button yellow" href="/#booking">Book a table <span>↗</span></Link></header>{children}<footer><Link className="footer-logo" href="/">THE WOK<span>鑊氣</span></Link><p>Chinese kitchen by the sea.<br/>Come hungry. Stay a little longer.</p><div><Link href="/menu">Explore the menu</Link><Link href="/#booking">Plan your evening</Link></div><small>© {new Date().getFullYear()} The Wok. Food, fire & good company.</small></footer></body></html>;
}
