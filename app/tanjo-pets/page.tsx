import {redirect} from 'next/navigation';
export const dynamic='force-dynamic';
export const metadata={title:'Beyond the Veil',robots:{index:false,follow:false}};
export default function LegacyPetsPage(){redirect('/beyond-the-veil');}
