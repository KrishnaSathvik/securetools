import { Link, NavLink } from 'react-router-dom';
import { Logo } from '@/components/Logo';
import { ThemeToggle } from '@/components/ThemeToggle';

export const Header = () => (
  <header className="border-b">
    <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
      <Link to="/" className="-ml-1 flex items-center gap-2.5 rounded-md px-1 py-1 text-lg font-semibold tracking-tight">
        <Logo className="h-7 w-7" />
        SecureTools
      </Link>
      <nav aria-label="Main" className="flex items-center gap-1">
        <NavLink
          to="/blog"
          className={({ isActive }) => `btn ${isActive ? 'bg-selected text-foreground' : 'btn-quiet'}`}
        >
          Guides
        </NavLink>
        <ThemeToggle />
      </nav>
    </div>
  </header>
);
