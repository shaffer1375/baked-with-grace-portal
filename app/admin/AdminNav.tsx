'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const links = [
  { href: '/admin', label: 'Dashboard' },
  { href: '/admin/orders', label: 'Orders' },
  { href: '/admin/products', label: 'Products' },
  { href: '/menu', label: 'Public Menu' },
  { href: '/order', label: 'Order Form' },
  { href: '/', label: 'Main Site' },
];

export default function AdminNav() {
  const pathname = usePathname();

  return (
    <nav className="sticky top-0 z-20 border-b border-pink-100/15 bg-black/70 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4 py-3 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-2">
          <div className="h-7 w-7 rounded-full bg-pink-200 flex items-center justify-center text-xs font-bold text-black">
            BG
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-[0.25em] text-pink-200/80">
              Baked with Grace
            </p>
            <p className="text-xs text-gray-300">Admin workspace</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 md:justify-end">
          {links.map((link) => {
            const isActive =
              pathname === link.href ||
              (link.href !== '/admin' && pathname.startsWith(link.href));

            return (
              <Link
                key={link.href}
                href={link.href}
                className={[
                  'px-3 py-1.5 rounded-full text-xs font-medium transition-colors border',
                  isActive
                    ? 'bg-pink-200 text-black border-pink-200'
                    : 'border-pink-100/30 text-pink-100/80 hover:bg-pink-100/10',
                ].join(' ')}
              >
                {link.label}
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
