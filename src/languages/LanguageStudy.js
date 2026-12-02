import React from 'react';
import { useSearchParams } from 'react-router-dom';
import Page from '../ui/Page';
import PageHeader from '../ui/PageHeader';
import TabList from '../ui/TabList';
import Card from '../ui/Card';
import EmptyState from '../ui/EmptyState';

const TABS = [
  { key: 'korean', label: 'Korean 🇰🇷', nothingHereText: '아직 내용이 없습니다.' },
  { key: 'japanese', label: 'Japanese 🇯🇵', nothingHereText: 'まだ内容がありません。' },
];

function LanguagePanel({ tab }) {
  return (
    <Card>
      <EmptyState title={tab.label}>
        <p>{tab.nothingHereText || 'Nothing here yet.'}</p>
      </EmptyState>
    </Card>
  );
}

export default function LanguageStudy() {
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedTab = TABS.find((tab) => tab.key === searchParams.get('lang')) || TABS[0];

  const selectTab = (key) => {
    setSearchParams({ lang: key }, { replace: true });
  };

  return (
    <Page>
      <PageHeader title="Language Study">
        <TabList
          label="Language options"
          options={TABS}
          value={selectedTab.key}
          onChange={selectTab}
          idPrefix="language-tab"
          panelId="language-panel"
        />
      </PageHeader>
      <div id="language-panel" role="tabpanel" aria-labelledby={`language-tab-${selectedTab.key}`}>
        <LanguagePanel tab={selectedTab} />
      </div>
    </Page>
  );
}
