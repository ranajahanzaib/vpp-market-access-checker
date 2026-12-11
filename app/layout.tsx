import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = {title:'GridAccess — Market access intelligence',description:'Evidence-linked market access intelligence for distributed energy resources and virtual power plants.'};
export default function RootLayout({children}:{children:React.ReactNode}) { return <html lang="en"><body>{children}</body></html>; }
