import type { Metadata } from 'next';
import { Archivo, Anton } from 'next/font/google';
import Script from 'next/script';
import { site } from '@/content/site';
import './globals.css';
import './reference.css';
import './opening.css';
import './hero-details.css';
import './dish-focus.css';
import './header-marquee.css';
import './dish-motion.css';
import './book-and-bar.css';
import './bar-fidelity.css';
import './footer-cart.css';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { AnnouncementMarquee } from '@/components/announcement-marquee';
import { introReloadScript } from '@/components/intro-bootstrap';
import { TableOrderProvider } from '@/components/table-order';
import { MenuProvider } from '@/components/menu-context';
import { getMenu } from '@/lib/menu';
export const revalidate = 300;
const archivo = Archivo({ subsets: ['latin'], variable: '--font-body', display: 'swap' });
const anton = Anton({ weight: '400', subsets: ['latin'], variable: '--font-display', display: 'swap' });
export const metadata: Metadata = { metadataBase: new URL(site.url), title: { default: 'The Wok — Chinese Kitchen by the Sea', template: '%s | The Wok' }, description: site.description, openGraph: { title: 'The Wok — Chinese Kitchen by the Sea', description: site.description, type: 'website' }, robots: { index: process.env.NODE_ENV === 'production' && !site.url.includes('localhost'), follow: true } };
export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
 const menu = await getMenu();
 return <html lang="en" data-motion="full"><body className={`${archivo.variable} ${anton.variable}`}><Script id="wok-intro-reload" strategy="beforeInteractive">{introReloadScript}</Script><a className="skip-link" href="#main">Skip to content</a><MenuProvider menu={menu}><TableOrderProvider><SiteHeader/>{children}</TableOrderProvider></MenuProvider><SiteFooter/><AnnouncementMarquee/></body></html>;
}
