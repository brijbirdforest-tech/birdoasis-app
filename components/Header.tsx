'use client';

import Link from 'next/link';

interface HeaderProps {
  onStartClick: () => void;
}

export default function Header({ onStartClick }: HeaderProps) {
  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link href="/" className="flex items-center">
            <span className="text-2xl font-bold text-[#2E7D32]">Bird Forest</span>
          </Link>

          <nav className="hidden md:flex items-center space-x-8">
            <button
              onClick={() => scrollToSection('map')}
              className="text-gray-600 hover:text-[#2E7D32] transition-colors"
            >
              Map
            </button>
            <button
              onClick={() => scrollToSection('how-it-works')}
              className="text-gray-600 hover:text-[#2E7D32] transition-colors"
            >
              How It Works
            </button>
            <Link
              href="/dashboard"
              className="text-gray-600 hover:text-[#2E7D32] transition-colors"
            >
              Dashboard
            </Link>
            <button
              onClick={onStartClick}
              className="px-6 py-2 bg-[#2E7D32] text-white rounded-lg hover:bg-[#1B5E20] transition-colors font-medium"
            >
              Start
            </button>
          </nav>

          <button
            onClick={onStartClick}
            className="md:hidden px-4 py-2 bg-[#2E7D32] text-white rounded-lg hover:bg-[#1B5E20] transition-colors font-medium text-sm"
          >
            Start
          </button>
        </div>
      </div>
    </header>
  );
}
