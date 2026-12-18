import React, { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { useStudio } from '../context/StudioContext.tsx';

const NAV_LINKS = [
  { to: '/a-propos', label: 'À propos' },
  { to: '/services', label: 'Services' },
  { to: '/portfolio', label: 'Portfolio' },
  { to: '/boutique', label: 'Boutique' },
  { to: '/contact', label: 'Contact' },
];

export function Navbar() {
  const {
    data: { config },
    cartCount,
    setIsCartOpen,
  } = useStudio();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-black/8 bg-[var(--brand-surface)]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1 : Marque sur une ligne */}
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="font-display text-2xl font-semibold tracking-tight text-[var(--brand-primary)] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--brand-accent)]"
        >
          {config.companyName}
        </Link>

        {/* Zone 2 : Navigation textuelle épurée */}
        <nav
          aria-label="Navigation principale"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[var(--brand-muted)]"
        >
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[var(--brand-primary)] ${
                  isActive ? 'text-[var(--brand-primary)] font-semibold' : ''
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span>{item.label}</span>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-[21px] h-[2px] bg-[var(--brand-accent)]"
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Zone 3 : Action principale + panier */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            aria-label={`Ouvrir le panier (${cartCount} article${cartCount > 1 ? 's' : ''})`}
            className="relative inline-flex h-10 items-center gap-2 border border-black/12 bg-white/70 px-3.5 text-sm font-medium text-[var(--brand-primary)] transition-colors duration-150 hover:border-[var(--brand-primary)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="h-4 w-4" strokeWidth={1.75} />
            <span className="hidden sm:inline">Panier</span>
            <span className="font-mono-tabular text-xs font-medium text-[var(--brand-accent)]">
              ({cartCount})
            </span>
          </button>

          <Link
            to="/admin"
            className="hidden sm:inline-flex h-10 items-center bg-[var(--brand-primary)] px-4 text-xs font-medium tracking-wide text-white transition-colors duration-150 hover:bg-[var(--brand-secondary)] whitespace-nowrap shrink-0"
          >
            Espace Admin
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            aria-expanded={mobileOpen}
            className="inline-flex h-11 w-11 items-center justify-center border border-black/12 text-[var(--brand-primary)] md:hidden cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Menu mobile */}
      {mobileOpen && (
        <div className="border-t border-black/8 bg-[var(--brand-surface)] px-4 py-4 md:hidden">
          <nav aria-label="Menu mobile" className="flex flex-col gap-1">
            <NavLink
              to="/"
              onClick={() => setMobileOpen(false)}
              className="flex min-h-[44px] items-center px-3 text-base font-medium text-[var(--brand-primary)] hover:bg-black/4"
            >
              Accueil
            </NavLink>
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex min-h-[44px] items-center px-3 text-base font-medium transition-colors ${
                    isActive
                      ? 'bg-black/5 text-[var(--brand-primary)] font-semibold'
                      : 'text-[var(--brand-muted)] hover:bg-black/4 hover:text-[var(--brand-primary)]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="mt-3 border-t border-black/8 pt-3">
              <Link
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] items-center justify-center bg-[var(--brand-primary)] px-4 text-sm font-medium text-white"
              >
                Accéder à l’espace administrateur
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
