import React from 'react';
import Card from '../ui/Card';
import CardHeading from '../ui/CardHeading';
import styles from './styles/QuickStats.module.css';

function averagePoints(activities, totalPoints) {
  if (activities.length === 0) {
    return 0;
  }
  return Math.round((totalPoints / activities.length) * 10) / 10;
}

export default function QuickStats({ activities, totalPoints }) {
  const stats = [
    { label: 'Total Activities', value: activities.length },
    { label: 'Total Points', value: Math.round(totalPoints * 10) / 10 },
    { label: 'Avg Points/Activity', value: averagePoints(activities, totalPoints) },
  ];
  return (
    <Card padded>
      <CardHeading>Quick Stats</CardHeading>
      <div className={styles.grid}>
        {stats.map((stat) => (
          <div key={stat.label} className={styles.stat}>
            <div className={styles.value}>{stat.value}</div>
            <div className={styles.label}>{stat.label}</div>
          </div>
        ))}
      </div>
    </Card>
  );
}
