import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Page from '../ui/Page';
import PageHeader from '../ui/PageHeader';
import Card from '../ui/Card';
import EmptyState from '../ui/EmptyState';
import LinkButton from '../ui/LinkButton';
import TabNav from '../ui/TabNav';
import { MEDIA_TYPES, TYPE_KEYS } from './mediaTypes';
import styles from './styles/MediaReviews.module.css';

// Each tab is a child route of /media-reviews (see App.js)
const REVIEW_TABS = TYPE_KEYS.map((key) => ({ to: key, label: MEDIA_TYPES[key].tabLabel }));
const TABS = [...REVIEW_TABS, { to: 'top-games-2026', label: 'My Top 10 Games 2026' }];

export default function MediaReviews() {
  const { pathname } = useLocation();
  const { isAdmin } = useAuth();
  // Start the add form on the type of the open tab
  const currentTab = REVIEW_TABS.find((tab) => pathname.endsWith(`/${tab.to}`));
  const addUrl = `/media-reviews/new${currentTab ? `?type=${currentTab.to}` : ''}`;

  const addButton = isAdmin && (
    <LinkButton to={addUrl}>
      <span className={styles.plus} aria-hidden="true">
        +
      </span>{' '}
      Add review
    </LinkButton>
  );

  return (
    <Page>
      <PageHeader title="Media Reviews" action={addButton}>
        <TabNav label="Media type" tabs={TABS} />
      </PageHeader>
      <Outlet />
    </Page>
  );
}

export function ComingSoon({ icon, title }) {
  return (
    <Card>
      <EmptyState icon={icon} title={`${title} are coming soon`}>
        <p>Nothing here yet. Check back later.</p>
      </EmptyState>
    </Card>
  );
}
