import React from 'react';
import { NavLink } from 'react-router-dom';
import styles from './styles/Tabs.module.css';

// Tabs that are links to child routes.
// tabs: [{ to, label, end }]; end: true matches only that exact path.
export default function TabNav({ label, tabs }) {
  return (
    <nav className={styles.tabs} aria-label={label}>
      {tabs.map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.to}
          end={tab.end}
          className={({ isActive }) => (isActive ? `${styles.tab} ${styles.active}` : styles.tab)}
        >
          {tab.label}
        </NavLink>
      ))}
    </nav>
  );
}
