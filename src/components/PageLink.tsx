import type { AnchorHTMLAttributes } from 'react';
import { useIonRouter } from '@ionic/react';

/** An ordinary link that changes the page without reloading. Ionic's own link hides its focus ring from the keyboard. */
export default function PageLink({ to, ...rest }: { to: string } & AnchorHTMLAttributes<HTMLAnchorElement>) {
  const router = useIonRouter();
  return <a {...rest} href={to} onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); router.push(to); }} />;
}
