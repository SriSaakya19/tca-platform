
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import {
  House,
  Users,
  TrendingUp,
  ChartNoAxesCombined,
  Swords,
  BrainCircuit,
  Activity,
  Target,
  ScanEye,
  BookOpen,
  Microscope,
  Mail,
  Menu,
  X,
  ArrowUpRight,
  FolderKanban,
} from "lucide-react";

const navItems = [
  {
    label: "Home",
    href: "/",
    icon: House,
  },
  {
    label: "Players",
    href: "/players",
    icon: Users,
  },
  {
    label: "Player Growth",
    href: "/growth",
    icon: TrendingUp,
  },
  {
    label: "Statistics",
    href: "/statistics",
    icon: ChartNoAxesCombined,
  },
  {
    label: "Projects",
    href: "/projects",
    icon: FolderKanban,
  },
  {
    label: "Player vs Player",
    href: "/arena/battle",
    icon: Swords,
  },
  {
    label: "Player Intelligence",
    href: "/intelligence",
    icon: BrainCircuit,
  },
  {
    label: "Bowling Lab",
    href: "/bowling-lab",
    icon: Activity,
  },
  {
    label: "XI Lab",
    href: "/xi-lab",
    icon: Target,
  },
  {
    label: "Cricket IQ Arena",
    href: "/cricket-iq",
    icon: ScanEye,
  },
  {
    label: "Classroom",
    href: "/classroom",
    icon: BookOpen,
  },
  {
    label: "Methodology",
    href: "/#methodology",
    icon: Microscope,
  },
  {
    label: "Contact",
    href: "/contact",
    icon: Mail,
  },
];

export default function Navbar() {
  const pathname = usePathname();

  const [menuOpen, setMenuOpen] = useState(false);

  const isActive = (href: string) => {
    if (href === "/") {
      return pathname === "/";
    }

    if (href === "/#methodology") {
      return false;
    }

    return pathname === href || pathname.startsWith(href + "/");
  };

  const closeMenu = () => {
    setMenuOpen(false);
  };

  return (
    <header className="tca-navbar">
      <div className="tca-nav-inner">

        {/* BRAND */}
        <Link
          href="/"
          className="tca-brand"
          onClick={closeMenu}
        >
          <span className="tca-brand-mark">
            TCA
          </span>

          <span className="tca-brand-copy">
            <strong>THE CRICKET ALCHEMIST</strong>
            <small>CRICKET INTELLIGENCE</small>
          </span>
        </Link>

        {/* DESKTOP NAVIGATION */}
        <nav
          className="tca-desktop-nav"
          aria-label="Main navigation"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);

            return (
              <Link
                key={item.label}
                href={item.href}
                className={
                  "tca-nav-item " +
                  (active ? "active" : "")
                }
                onClick={closeMenu}
                aria-current={active ? "page" : undefined}
              >
                <Icon
                  size={16}
                  strokeWidth={1.7}
                />

                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* DESKTOP CTA */}
        <Link
          href="/players"
          className="tca-nav-cta"
          onClick={closeMenu}
        >
          EXPLORE TCA
          <ArrowUpRight size={15} />
        </Link>

        {/* MOBILE MENU BUTTON */}
        <button
          className="tca-menu-toggle"
          onClick={() => setMenuOpen((previous) => !previous)}
          aria-label={
            menuOpen
              ? "Close navigation menu"
              : "Open navigation menu"
          }
          aria-expanded={menuOpen}
          aria-controls="tca-mobile-navigation"
          type="button"
        >
          {menuOpen ? (
            <X size={23} />
          ) : (
            <Menu size={23} />
          )}
        </button>
      </div>

      {/* MOBILE NAVIGATION */}
      {menuOpen && (
        <nav
          id="tca-mobile-navigation"
          className="tca-mobile-nav"
          aria-label="Mobile navigation"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);

            return (
              <Link
                key={item.label}
                href={item.href}
                className={
                  "tca-mobile-item " +
                  (active ? "active" : "")
                }
                onClick={closeMenu}
                aria-current={active ? "page" : undefined}
              >
                <Icon size={19} />

                <span>{item.label}</span>
              </Link>
            );
          })}

          {/* MOBILE CTA */}
          <Link
            href="/players"
            className="tca-mobile-cta"
            onClick={closeMenu}
          >
            EXPLORE TCA
            <ArrowUpRight size={16} />
          </Link>
        </nav>
      )}
    </header>
  );
}
