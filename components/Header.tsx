'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

interface HeaderProps {
  onStartClick?: () => void;
}

export default function Header({ onStartClick }: HeaderProps) {
  const router = useRouter();
  const pathname = usePathname();
  const isHome = pathname === '/';

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleNavClick = (target: string) => {
    if (isHome) {
      scrollToSection(target);
      return;
    }

    router.push(`/#${target}`);
  };

  const handleStart = () => {
    if (onStartClick) {
      onStartClick();
      return;
    }
    // On homepage, open modal directly via event; elsewhere, navigate with a flag
    if (isHome) {
      window.dispatchEvent(new CustomEvent('open-start-modal'));
    } else {
      router.push('/?start=1');
    }
  };

  const navItems = [
    { label: 'Map', target: 'map' },
    { label: 'Roles', target: 'roles' },
    { label: 'How It Works', target: 'how-it-works' },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-white/20 bg-white/70 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#1B5E20] to-[#66BB6A] text-white flex items-center justify-center font-semibold shadow-lg">BO</div>
            <div>
              <p className="text-lg font-semibold text-[#1B5E20] leading-none">Bird Oasis</p>
              {/* <p className="text-[11px] uppercase tracking-[0.3em] text-slate-500">Regenerate</p> */}
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-6">
            {navItems.map((item) => (
              <button
                key={item.label}
                onClick={() => handleNavClick(item.target)}
                className="group relative text-sm font-semibold text-slate-600 hover:text-[#1B5E20] transition"
              >
                {item.label}
                <span className="absolute inset-x-0 -bottom-2 h-0.5 bg-gradient-to-r from-transparent via-[#1B5E20] to-transparent opacity-0 group-hover:opacity-100" />
              </button>
            ))}
            <Link
              href="/resources"
              className="text-sm font-semibold text-slate-600 hover:text-[#1B5E20] transition"
            >
              Resources
            </Link>
            <Link
              href="/roadmap"
              className="text-sm font-semibold text-slate-600 hover:text-[#1B5E20] transition"
            >
              Roadmap
            </Link>
            <Link
              href="/dashboard"
              className="text-sm font-semibold text-slate-600 hover:text-[#1B5E20] transition"
            >
              Dashboard
            </Link>
            {/* <Link
              href="/bird-oasis-admin"
              className="text-sm font-semibold text-slate-600 hover:text-[#1B5E20] transition"
            >
              Admin
            </Link> */}
            <button
              onClick={handleStart}
              className="px-5 py-2 rounded-full bg-gradient-to-r from-[#1B5E20] to-[#43A047] text-white font-semibold shadow-lg shadow-emerald-200/40 hover:-translate-y-0.5 transition"
            >
              Start a habitat
            </button>
          </nav>

          <div className="md:hidden flex items-center gap-3">
            <Link href="/roadmap" className="text-sm font-semibold text-[#1B5E20]">
              Roadmap
            </Link>
            <Link href="/dashboard" className="text-sm font-semibold text-[#1B5E20]">
              Dashboard
            </Link>
            <Link href="/resources" className="text-sm font-semibold text-[#1B5E20]">
              Resources
            </Link>
            <button
              onClick={handleStart}
              className="px-4 py-2 rounded-full bg-[#1B5E20] text-white text-sm font-semibold"
            >
              Start
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
