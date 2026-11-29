import { navigation, routeHref, type RouteId } from '../../app/navigation';

export function GameNavigation({ active }: { active: RouteId }) {
  return (
    <nav className="game-nav" aria-label="遊戲主導航">
      {navigation.map((entry) => (
        <a
          key={entry.id}
          href={routeHref(entry.id)}
          aria-current={entry.id === active ? 'page' : undefined}
          className="nav-link"
        >
          <span className="nav-icon" aria-hidden="true">{entry.icon}</span>
          <span>{entry.label}</span>
        </a>
      ))}
    </nav>
  );
}
