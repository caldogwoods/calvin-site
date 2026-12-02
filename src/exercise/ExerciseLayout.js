import React from 'react';
import { Outlet } from 'react-router-dom';
import TabNav from '../ui/TabNav';
import styles from './styles/ExerciseLayout.module.css';

// Each tab is a child route of /exercise-tracker (see App.js)
const TABS = [
  { to: '/exercise-tracker', label: 'Activities', end: true },
  { to: '/exercise-tracker/one-punch-man', label: 'One Punch Man' },
];

export default function ExerciseLayout() {
  return (
    <>
      <div className={styles.tabsWrapper}>
        <TabNav label="Exercise pages" tabs={TABS} />
      </div>
      <Outlet />
    </>
  );
}
