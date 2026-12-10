import type { MetadataRoute } from 'next';
import { site } from '@/content/site';
export default function sitemap(): MetadataRoute.Sitemap {return ['', '/menu'].map(path=>({url:`${site.url}${path}`,changeFrequency:'weekly',priority:path?0.8:1}));}
