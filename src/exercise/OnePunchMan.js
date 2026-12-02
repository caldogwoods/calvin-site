import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../supabaseClient';
import Page from '../ui/Page';
import PageHeader from '../ui/PageHeader';
import Banner from '../ui/Banner';
import OpmDayPicker from './OpmDayPicker';
import OpmExerciseCard from './OpmExerciseCard';
import OpmHistory from './OpmHistory';
import { OPM_EXERCISES, currentStreak, goalsMet, toDateKey, totalsByDay } from './opmWorkout';
import styles from './styles/OnePunchMan.module.css';

function Streak({ days }) {
  return (
    <div className={styles.streak} title="Days in a row with every goal met">
      <span className={styles.streakNumber}>{days}</span>
      <span>day streak</span>
    </div>
  );
}

export default function OnePunchMan() {
  const { user } = useAuth();
  const today = toDateKey(new Date());
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedDay, setSelectedDay] = useState(today);

  const fetchLogs = useCallback(async () => {
    const { data, error: queryError } = await supabase
      .from('opm_logs')
      .select('id, exercise, amount, log_date')
      .eq('user_id', user.id)
      .order('created_at');
    if (queryError) {
      setError(`Could not load your log: ${queryError.message}`);
    } else {
      setLogs(data);
    }
    setLoading(false);
  }, [user.id]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  const addEntry = async (exercise, amount) => {
    setError('');
    const { data, error: queryError } = await supabase
      .from('opm_logs')
      .insert({ user_id: user.id, exercise, amount, log_date: selectedDay })
      .select('id, exercise, amount, log_date')
      .single();
    if (queryError) {
      setError(`Could not save: ${queryError.message}`);
    } else {
      setLogs((current) => [...current, data]);
    }
  };

  const removeEntry = async (id) => {
    setError('');
    const { error: queryError } = await supabase.from('opm_logs').delete().eq('id', id);
    if (queryError) {
      setError(`Could not remove: ${queryError.message}`);
    } else {
      setLogs((current) => current.filter((log) => log.id !== id));
    }
  };

  const totals = useMemo(() => totalsByDay(logs), [logs]);
  const streak = currentStreak(totals, today);
  const dayLogs = logs.filter((log) => log.log_date === selectedDay);
  const dayGoalsMet = goalsMet(totals[selectedDay]);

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
        title="One Punch Man Workout"
        subtitle="100 push-ups, 100 sit-ups, 10 minutes of plank, 100 squats, and 1 hour of cardio."
        action={<Streak days={streak} />}
      />

      {error && (
        <div className={styles.error}>
          <Banner tone="error">{error}</Banner>
        </div>
      )}

      <OpmHistory
        totals={totals}
        today={today}
        selectedDay={selectedDay}
        onSelect={setSelectedDay}
      />

      <OpmDayPicker
        selectedDay={selectedDay}
        today={today}
        goalsMetCount={dayGoalsMet}
        onSelect={setSelectedDay}
      />

      <div className={styles.grid}>
        {OPM_EXERCISES.map((exercise) => (
          <OpmExerciseCard
            key={exercise.key}
            exercise={exercise}
            entries={dayLogs.filter((log) => log.exercise === exercise.key)}
            onAdd={addEntry}
            onRemove={removeEntry}
          />
        ))}
      </div>
    </Page>
  );
}
