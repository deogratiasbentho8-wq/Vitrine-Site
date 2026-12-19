import React, { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { useStudio } from '../context/StudioContext.tsx';

const NAV_LINKS = [
  { to: '/', label: 'Accueil' },
  { to: '/collections', label: 'Collections' },
  { to: '/boutique', label: 'Boutique' },
  { to: '/services', label: 'Services' },
  { to: '/portfolio', label: 'Galerie' },
  { to: '/a-propos', label: 'La Maison' },
];

export function Navbar() {
  const {
    data: { config },
    cartCount,
    setIsCartOpen,
  } = useStudio();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--brand-border)] bg-[var(--brand-surface-glass)] backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1320px] items-center justify-between gap-4 lg:gap-6 px-4 sm:px-6 lg:px-8">
        {/* Zone 1 : Logo & Wordmark BOB COUTURE */}
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2.5 font-display text-2xl font-semibold tracking-[0.06em] text-[var(--brand-heading)] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--brand-accent)]"
        >
          {config.logoUrl && (
            <img
              src={config.logoUrl}
              alt={`Logo ${config.companyName}`}
              className="h-9 w-9 rounded-full border border-[#C8A96A]/70 bg-[#FAF7F2] object-cover shrink-0"
            />
          )}
          <span>{config.companyName}</span>
        </Link>

        {/* Zone 2 : Liens sobres sur une ligne */}
        <nav
          aria-label="Navigation principale"
          className="hidden lg:flex items-center gap-5 xl:gap-7 text-sm font-medium text-[var(--brand-muted)]"
        >
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[var(--brand-heading)] ${
                  isActive ? 'text-[var(--brand-heading)] font-semibold' : ''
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

        {/* Zone 3 : Panier & Prise de rendez-vous */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            aria-label={`Ouvrir le panier (${cartCount} article${cartCount > 1 ? 's' : ''})`}
            className="inline-flex h-10 items-center gap-2 border border-[var(--brand-border)] bg-[var(--brand-card)] px-3.5 text-xs font-medium text-[var(--brand-heading)] transition-colors hover:border-[var(--brand-border-strong)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="h-4 w-4 text-[var(--brand-accent)]" strokeWidth={1.6} />
            <span className="hidden sm:inline">Panier</span>
            <span className="font-mono-tabular text-[var(--brand-accent)]">({cartCount})</span>
          </button>

          <Link
            to="/rendez-vous"
            className="hidden sm:inline-flex h-10 items-center bg-[var(--brand-btn-bg)] px-4 text-xs font-semibold tracking-wide text-[var(--brand-btn-text)] transition-colors hover:bg-[var(--brand-btn-hover)] whitespace-nowrap shrink-0"
          >
            Rendez-vous
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            aria-expanded={mobileOpen}
            className="inline-flex h-11 w-11 items-center justify-center border border-[var(--brand-border)] text-[var(--brand-heading)] lg:hidden cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Menu mobile */}
      {mobileOpen && (
        <div className="border-t border-[var(--brand-border)] bg-[var(--brand-surface)] px-4 py-4 lg:hidden">
          <nav aria-label="Menu mobile" className="flex flex-col gap-1">
            {[
              ...NAV_LINKS,
              { to: '/sur-mesure', label: 'Commander sur mesure' },
              { to: '/rendez-vous', label: 'Prendre rendez-vous' },
              { to: '/contact', label: 'Contact' },
            ].map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex min-h-[44px] items-center px-3 text-base font-medium transition-colors ${
                    isActive
                      ? 'bg-white/8 text-[var(--brand-heading)] font-semibold'
                      : 'text-[var(--brand-muted)] hover:bg-white/5 hover:text-[var(--brand-heading)]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="mt-3 border-t border-[var(--brand-border)] pt-3">
              <Link
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] items-center justify-center bg-[var(--brand-btn-bg)] px-4 text-sm font-semibold text-[var(--brand-btn-text)]"
              >
                Espace Administrateur
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
