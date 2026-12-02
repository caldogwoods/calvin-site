import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../supabaseClient';
import Page from '../ui/Page';
import PageHeader from '../ui/PageHeader';
import Card from '../ui/Card';
import Banner from '../ui/Banner';
import Button from '../ui/Button';
import BackLink from '../ui/BackLink';
import CardHeading from '../ui/CardHeading';
import GoalForm from './GoalForm';
import GoalSummary from './GoalSummary';
import LevelCard from './LevelCard';
import PointsByTypeChart from './PointsByTypeChart';
import PointsOverTimeChart from './PointsOverTimeChart';
import QuickStats from './QuickStats';
import { POINT_THRESHOLDS } from './constants';
import styles from './styles/ExerciseStats.module.css';

export default function ExerciseStats() {
  const { user } = useAuth();
  const [activities, setActivities] = useState([]);
  const [goal, setGoal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showGoalForm, setShowGoalForm] = useState(false);
  const [targetPoints, setTargetPoints] = useState('');
  const [endDate, setEndDate] = useState('');
  const [goalName, setGoalName] = useState('');
  const [editingGoal, setEditingGoal] = useState(false);
  const [error, setError] = useState('');

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);

      // Fetch activities
      const { data: activitiesData, error: activitiesError } = await supabase
        .from('activities')
        .select('*')
        .eq('user_id', user.id)
        .order('activity_date', { ascending: true });

      if (activitiesError) {
        throw activitiesError;
      }
      setActivities(activitiesData || []);

      // Fetch active goal
      const { data: goalData, error: goalError } = await supabase
        .from('goals')
        .select('*')
        .eq('user_id', user.id)
        .eq('is_active', true)
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      if (goalError && goalError.code !== 'PGRST116') {
        throw goalError;
      }
      setGoal(goalData);
    } catch (err) {
      console.error('Error fetching data:', err);
      setError('Failed to load data');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user, fetchData]);

  const handleSetGoal = async (e) => {
    e.preventDefault();
    setError('');

    try {
      // Deactivate old goals
      if (goal) {
        await supabase.from('goals').update({ is_active: false }).eq('id', goal.id);
      }

      // Create new goal
      const { error: queryError } = await supabase.from('goals').insert({
        user_id: user.id,
        target_points: parseInt(targetPoints, 10),
        end_date: endDate,
        name: goalName || null,
        is_active: true,
      });

      if (queryError) {
        throw queryError;
      }

      setTargetPoints('');
      setEndDate('');
      setGoalName('');
      setShowGoalForm(false);
      await fetchData();
    } catch (err) {
      console.error('Error setting goal:', err);
      setError(`Failed to set goal: ${err.message}`);
    }
  };

  const handleDeleteGoal = async () => {
    if (!window.confirm('Delete current goal?')) {
      return;
    }

    try {
      const { error: queryError } = await supabase
        .from('goals')
        .update({ is_active: false })
        .eq('id', goal.id);

      if (queryError) {
        throw queryError;
      }
      await fetchData();
    } catch (err) {
      console.error('Error deleting goal:', err);
      setError('Failed to delete goal');
    }
  };

  const handleEditGoal = () => {
    setEditingGoal(true);
    setGoalName(goal.name || '');
    setTargetPoints(goal.target_points.toString());
    setEndDate(goal.end_date);
  };

  const handleUpdateGoal = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const { error: queryError } = await supabase
        .from('goals')
        .update({
          name: goalName || null,
          target_points: parseInt(targetPoints, 10),
          end_date: endDate,
        })
        .eq('id', goal.id);

      if (queryError) {
        throw queryError;
      }

      setEditingGoal(false);
      setGoalName('');
      setTargetPoints('');
      setEndDate('');
      await fetchData();
    } catch (err) {
      console.error('Error updating goal:', err);
      setError(`Failed to update goal: ${err.message}`);
    }
  };

  const cancelEdit = () => {
    setEditingGoal(false);
    setGoalName('');
    setTargetPoints('');
    setEndDate('');
  };

  // Calculate stats
  const totalPoints = activities.reduce((sum, activity) => sum + activity.points, 0);

  const currentLevel =
    [...POINT_THRESHOLDS].reverse().find((threshold) => totalPoints >= threshold.points) ||
    POINT_THRESHOLDS[0];

  // Points over time (cumulative)
  const cumulativeData = activities.reduce((acc, activity) => {
    const lastTotal = acc.length > 0 ? acc[acc.length - 1].total : 0;
    acc.push({
      date: new Date(activity.activity_date).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      }),
      total: lastTotal + activity.points,
      points: activity.points,
    });
    return acc;
  }, []);

  // Points by activity type
  const pointsByType = activities.reduce((acc, activity) => {
    acc[activity.activity_type] = (acc[activity.activity_type] || 0) + activity.points;
    return acc;
  }, {});

  const activityTypeData = Object.entries(pointsByType).map(([name, points]) => ({
    name,
    points: Math.round(points * 10) / 10,
  }));

  // Goal progress
  const daysLeft = goal
    ? Math.ceil((new Date(goal.end_date) - new Date()) / (1000 * 60 * 60 * 24))
    : null;
  const pointsLeft = goal ? Math.max(0, goal.target_points - totalPoints) : null;
  const progressPercent = goal ? Math.min(100, (totalPoints / goal.target_points) * 100) : null;

  if (loading) {
    return (
      <Page>
        <p>Loading...</p>
      </Page>
    );
  }

  return (
    <Page>
      <div className={styles.backRow}>
        <BackLink to="/exercise-tracker">← Back to Tracker</BackLink>
      </div>
      <PageHeader title="Exercise Stats" />

      {error && (
        <div className={styles.error}>
          <Banner tone="error">{error}</Banner>
        </div>
      )}

      <div className={styles.grid}>
        <LevelCard currentLevel={currentLevel} totalPoints={totalPoints} />

        <Card padded>
          <CardHeading>Goal</CardHeading>
          {goal && editingGoal && (
            <GoalForm
              idPrefix="edit-"
              goalName={goalName}
              targetPoints={targetPoints}
              endDate={endDate}
              onGoalNameChange={setGoalName}
              onTargetPointsChange={setTargetPoints}
              onEndDateChange={setEndDate}
              onSubmit={handleUpdateGoal}
              submitLabel="Update Goal"
              onCancel={cancelEdit}
            />
          )}
          {goal && !editingGoal && (
            <GoalSummary
              goal={goal}
              pointsLeft={pointsLeft}
              daysLeft={daysLeft}
              progressPercent={progressPercent}
              onEdit={handleEditGoal}
              onClear={handleDeleteGoal}
            />
          )}
          {!goal && showGoalForm && (
            <GoalForm
              idPrefix=""
              goalName={goalName}
              targetPoints={targetPoints}
              endDate={endDate}
              onGoalNameChange={setGoalName}
              onTargetPointsChange={setTargetPoints}
              onEndDateChange={setEndDate}
              onSubmit={handleSetGoal}
              submitLabel="Set Goal"
              onCancel={() => {
                setShowGoalForm(false);
              }}
            />
          )}
          {!goal && !showGoalForm && (
            <div className={styles.noGoal}>
              <p>No active goal set</p>
              <Button
                onClick={() => {
                  setShowGoalForm(true);
                }}
              >
                Set Goal
              </Button>
            </div>
          )}
        </Card>

        {/* Each chart is in a wide cell; the cell stretches its card to the row height */}
        <div className={styles.wideCell}>
          <PointsOverTimeChart data={cumulativeData} />
        </div>
        <div className={styles.wideCell}>
          <PointsByTypeChart data={activityTypeData} />
        </div>

        <QuickStats activities={activities} totalPoints={totalPoints} />
      </div>
    </Page>
  );
}
