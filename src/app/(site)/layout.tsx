import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { AnnouncementMarquee } from '@/components/announcement-marquee';
import { TableOrderProvider } from '@/components/table-order';
import { MenuProvider } from '@/components/menu-context';
import { getMenu } from '@/lib/menu';
export const revalidate = 300;
export default async function SiteLayout({ children }: Readonly<{ children: React.ReactNode }>) {
 const menu = await getMenu();
 return <><a className="skip-link" href="#main">Skip to content</a><MenuProvider menu={menu}><TableOrderProvider><SiteHeader/>{children}</TableOrderProvider></MenuProvider><SiteFooter/><AnnouncementMarquee/></>;
}
