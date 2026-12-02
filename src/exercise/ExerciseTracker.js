import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../supabaseClient';
import Page from '../ui/Page';
import PageHeader from '../ui/PageHeader';
import Card from '../ui/Card';
import Banner from '../ui/Banner';
import Button from '../ui/Button';
import Field from '../ui/Field';
import ActivityList from './ActivityList';
import CardHeading from '../ui/CardHeading';
import LevelBadge from './LevelBadge';
import { ACTIVITY_TYPES, POINT_THRESHOLDS } from './constants';
import styles from './styles/ExerciseTracker.module.css';

export default function ExerciseTracker() {
  const { user } = useAuth();
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedActivity, setSelectedActivity] = useState(ACTIVITY_TYPES[0].name);
  const [duration, setDuration] = useState('');
  const [notes, setNotes] = useState('');
  const [activityDate, setActivityDate] = useState(new Date().toISOString().split('T')[0]);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchActivities = useCallback(async () => {
    try {
      setLoading(true);
      const { data, error: queryError } = await supabase
        .from('activities')
        .select('*')
        .eq('user_id', user.id)
        .order('activity_date', { ascending: false });

      if (queryError) {
        throw queryError;
      }
      setActivities(data || []);
    } catch (err) {
      console.error('Error fetching activities:', err);
      setError('Failed to load activities');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      fetchActivities();
    }
  }, [user, fetchActivities]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    const activityType = ACTIVITY_TYPES.find((a) => a.name === selectedActivity);

    try {
      // Calculate points and round to nearest integer
      let calculatedPoints;
      if (activityType.multiplier) {
        calculatedPoints = duration ? Math.ceil(parseFloat(duration) * activityType.points) : 0;
      } else {
        calculatedPoints = Math.ceil(activityType.points);
      }

      const { error: queryError } = await supabase.from('activities').insert({
        user_id: user.id,
        activity_type: selectedActivity,
        duration_minutes: duration ? parseFloat(duration) : null,
        points: calculatedPoints,
        notes,
        activity_date: activityDate,
      });

      if (queryError) {
        throw queryError;
      }

      // Reset form
      setDuration('');
      setNotes('');
      setActivityDate(new Date().toISOString().split('T')[0]);

      // Refresh activities
      await fetchActivities();
    } catch (err) {
      console.error('Error adding activity:', err);
      setError(`Failed to add activity: ${err.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  const deleteActivity = async (id) => {
    if (!window.confirm('Delete this activity?')) {
      return;
    }

    try {
      const { error: queryError } = await supabase.from('activities').delete().eq('id', id);

      if (queryError) {
        throw queryError;
      }
      await fetchActivities();
    } catch (err) {
      console.error('Error deleting activity:', err);
      setError('Failed to delete activity');
    }
  };

  const totalPoints = activities.reduce((sum, activity) => sum + activity.points, 0);

  const currentLevel =
    [...POINT_THRESHOLDS].reverse().find((threshold) => totalPoints >= threshold.points) ||
    POINT_THRESHOLDS[0];

  const nextLevel = POINT_THRESHOLDS.find((threshold) => threshold.points > totalPoints);

  if (loading) {
    return (
      <Page>
        <p>Loading...</p>
      </Page>
    );
  }

  return (
    <Page>
      <PageHeader
        title="Exercise Tracker"
        action={
          <LevelBadge
            currentLevel={currentLevel}
            nextLevel={nextLevel}
            totalPoints={totalPoints}
          />
        }
      />

      {error && (
        <div className={styles.error}>
          <Banner tone="error">{error}</Banner>
        </div>
      )}

      <div className={styles.grid}>
        <Card padded>
          <CardHeading>Log Activity</CardHeading>
          <form className={styles.form} onSubmit={handleSubmit}>
            <Field label="Activity Type" htmlFor="activity-type">
              <select
                id="activity-type"
                value={selectedActivity}
                onChange={(e) => {
                  setSelectedActivity(e.target.value);
                }}
                disabled={submitting}
              >
                {ACTIVITY_TYPES.map((type) => (
                  <option key={type.name} value={type.name}>
                    {type.name} ({type.points} pts)
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Duration (minutes)" htmlFor="duration">
              <input
                id="duration"
                type="number"
                value={duration}
                onChange={(e) => {
                  setDuration(e.target.value);
                }}
                placeholder="Optional"
                min="1"
                disabled={
                  submitting || !ACTIVITY_TYPES.find((a) => a.name === selectedActivity).multiplier
                }
              />
            </Field>

            <Field label="Date" htmlFor="activity-date">
              <input
                id="activity-date"
                type="date"
                value={activityDate}
                onChange={(e) => {
                  setActivityDate(e.target.value);
                }}
                disabled={submitting}
                required
              />
            </Field>

            <Field label="Notes" htmlFor="notes">
              <textarea
                id="notes"
                value={notes}
                onChange={(e) => {
                  setNotes(e.target.value);
                }}
                placeholder="How did it go?"
                rows="3"
                disabled={submitting}
              />
            </Field>

            <Button type="submit" fullWidth disabled={submitting}>
              {submitting ? 'Adding...' : 'Add Activity'}
            </Button>
          </form>
        </Card>

        <Card padded>
          <CardHeading>Recent Activities</CardHeading>
          <ActivityList activities={activities} onDelete={deleteActivity} />
        </Card>
      </div>
    </Page>
  );
}
