import React from 'react';
import Button from '../ui/Button';
import EmptyState from '../ui/EmptyState';
import styles from './styles/ActivityList.module.css';

function ActivityItem({ activity, onDelete }) {
  return (
    <div className={styles.item}>
      <div className={styles.headerRow}>
        <strong>{activity.activity_type}</strong>
        <span className={styles.points}>{activity.points} pts</span>
      </div>
      <div className={styles.date}>{new Date(activity.activity_date).toLocaleDateString()}</div>
      {activity.duration_minutes && (
        <div className={styles.duration}>{activity.duration_minutes} minutes</div>
      )}
      {activity.notes && <div className={styles.notes}>{activity.notes}</div>}
      <div className={styles.actions}>
        <Button
          variant="danger"
          onClick={() => {
            onDelete(activity.id);
          }}
        >
          Delete
        </Button>
      </div>
    </div>
  );
}

export default function ActivityList({ activities, onDelete }) {
  if (activities.length === 0) {
    return (
      <EmptyState>
        <p>No activities yet. Start logging!</p>
      </EmptyState>
    );
  }
  return (
    <div className={styles.list}>
      {activities.map((activity) => (
        <ActivityItem key={activity.id} activity={activity} onDelete={onDelete} />
      ))}
    </div>
  );
}
