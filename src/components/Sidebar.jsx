import { useId } from 'react';
import { Link, NavLink } from 'react-router-dom';
import * as Tooltip from '@radix-ui/react-tooltip';
import { LayoutGroup, m, useReducedMotion } from 'motion/react';
import { LayoutDashboard, Users, UsersRound, Receipt, Settings } from 'lucide-react';

const navigation = [
  {
    title: 'Workspace',
    items: [
      { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
      { label: 'Users', path: '/users', icon: Users },
      { label: 'Groups', path: '/groups', icon: UsersRound },
      { label: 'Expenses', path: '/expenses', icon: Receipt },
    ],
  },
  {
    title: 'Administration',
    items: [{ label: 'Settings', path: '/settings', icon: Settings }],
  },
];

function BrandMark() {
  return (
    <span className="grid size-9 shrink-0 place-items-center rounded-[10px] border border-[#33463e] bg-[#171f1c] text-[#7ef1c0] shadow-sm">
      <svg viewBox="0 0 28 28" width="24" height="24" fill="none" aria-hidden="true">
        <path d="M4 13.5 11 7l4.5 4.2L23.5 4v7.3l-8 7.2-4.5-4.3L4 20.7z" fill="currentColor" />
        <path d="m11 18.2 4.5 4.3 8-7.2v4.9l-8 7.1-4.5-4.2L4 29.5v-4.8z" fill="currentColor" opacity=".46" transform="translate(0 -1.5)" />
      </svg>
    </span>
  );
}

export default function Sidebar({ rail = false, onNavigate }) {
  const groupId = useId();
  const reduced = useReducedMotion();
  return (
    <>
      <div className={'flex h-[var(--header-height)] shrink-0 items-center ' + (rail ? 'justify-center' : 'px-5')}>
        <Link to="/dashboard" onClick={onNavigate} aria-label="Kharcha Paani dashboard" className="flex w-fit items-center gap-3 rounded-lg">
          <BrandMark />
          {!rail && <span className="whitespace-nowrap">
            <span className="block text-[15px] leading-5 font-semibold tracking-[-.035em]">Kharcha Paani</span>
            <span className="block text-[11px] leading-4 text-muted-foreground">Admin console</span>
          </span>}
        </Link>
      </div>
      <LayoutGroup id={groupId}>
        <nav aria-label="Primary" className="flex-1 space-y-6 overflow-y-auto px-3 pt-6 pb-4">
          {navigation.map((group, index) => (
            <div key={group.title} className={rail && index > 0 ? 'border-t border-border pt-3' : ''}>
              {!rail && <p className="mb-2 px-3 text-[11px] font-semibold tracking-[.13em] text-muted-foreground uppercase">{group.title}</p>}
              <ul className="space-y-1">
                {group.items.map(({ label, path, icon: Icon }) => {
                  const link = (
                    <NavLink to={path} onClick={onNavigate} aria-label={label} className={'nav-link ' + (rail ? 'rail-link' : '')}>
                      {({ isActive }) => (
                        <>
                          {isActive && <m.span
                            aria-hidden="true" layoutId={reduced ? undefined : 'active-nav'} initial={false}
                            transition={{ type: 'tween', duration: .26, ease: [.22, .7, .2, 1] }}
                            className="absolute inset-0 -z-10 rounded-lg border border-accent-foreground/12 bg-accent"
                          />}
                          <Icon size={18} strokeWidth={1.75} aria-hidden="true" />
                          {!rail && <span>{label}</span>}
                          {isActive && !rail && <span className="ml-auto size-1.5 rounded-full bg-current" aria-hidden="true" />}
                        </>
                      )}
                    </NavLink>
                  );
                  return (
                    <li key={path}>
                      {rail ? (
                        <Tooltip.Root>
                          <Tooltip.Trigger asChild>{link}</Tooltip.Trigger>
                          <Tooltip.Portal>
                            <Tooltip.Content side="right" sideOffset={10} className="floating-panel z-[80] rounded-lg border border-border bg-popover px-2.5 py-1.5 text-xs font-semibold shadow-overlay">{label}</Tooltip.Content>
                          </Tooltip.Portal>
                        </Tooltip.Root>
                      ) : link}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      </LayoutGroup>
    </>
  );
}
