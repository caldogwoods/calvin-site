import React from 'react';
import { Outlet } from 'react-router-dom';
import Page from '../ui/Page';
import PageHeader from '../ui/PageHeader';
import Card from '../ui/Card';
import EmptyState from '../ui/EmptyState';
import PlayStationCard from './PlayStationCard';
import styles from './styles/PlayHistory.module.css';

// This page is logged-in-only (see the route in App.js)
export default function PlayHistory() {
  return (
    <Page>
      <PageHeader title="Play History" subtitle="Nintendo and PlayStation" />

      <div className={styles.grid}>
        <Card title="PlayStation" accentColor="var(--playstation)">
          <PlayStationCard />
        </Card>

        <Card title="Nintendo" accentColor="var(--nintendo)">
          <EmptyState icon="🕹️">
            <p>Coming soon</p>
          </EmptyState>
        </Card>
      </div>

      <Outlet />
    </Page>
  );
}
