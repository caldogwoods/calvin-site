import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { findEntryByName } from '../media/mediaTypes';
import DebugPanel from '../components/DebugPanel';
import Page from '../ui/Page';
import Card from '../ui/Card';
import BackLink from '../ui/BackLink';
import Banner from '../ui/Banner';
import EmptyState from '../ui/EmptyState';
import LinkButton from '../ui/LinkButton';
import ErrorText from '../ui/ErrorText';
import SegmentedControl from '../ui/SegmentedControl';
import TrophyHeader from './TrophyHeader';
import TrophyRow from './TrophyRow';
import { getPsnRaw, getPsnTrophies } from './psnApi';
import { readCache, writeCache } from './psnCache';
import { TYPE_ORDER } from './trophyTypes';
import styles from './styles/PsnGameTrophies.module.css';

// All trophies for one PlayStation game, opened from the Play History game list.
// The list page passes the game (name, cover, hours) in the link state, so the
// header can show at once while the trophies load.

const byName = (a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' });

// Each sort has a default direction; `asc` compares in its natural order.
// Values that are missing (not earned, no rarity) always go last.
const SORTS = [
  {
    key: 'game',
    label: 'Game order',
    defaultDir: 'asc',
    dirLabels: { asc: 'First to last', desc: 'Last to first' },
    value: (t) => t.id,
    compare: (a, b) => a - b,
  },
  {
    key: 'earned',
    label: 'Date earned',
    defaultDir: 'desc',
    dirLabels: { desc: 'Newest first', asc: 'Oldest first' },
    value: (t) => t.earnedAt,
    compare: (a, b) => a.localeCompare(b),
  },
  {
    key: 'name',
    label: 'Name',
    defaultDir: 'asc',
    dirLabels: { asc: 'A–Z', desc: 'Z–A' },
    value: (t) => t.name,
    compare: (a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }),
  },
  {
    key: 'rarity',
    label: 'Rarity',
    defaultDir: 'asc',
    dirLabels: { asc: 'Rarest first', desc: 'Most common first' },
    value: (t) => t.earnedRate,
    compare: (a, b) => a - b,
  },
  {
    key: 'type',
    label: 'Type',
    defaultDir: 'asc',
    dirLabels: { asc: 'Platinum first', desc: 'Bronze first' },
    value: (t) => (TYPE_ORDER.includes(t.type) ? TYPE_ORDER.indexOf(t.type) : null),
    compare: (a, b) => a - b,
  },
];

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'earned', label: 'Earned' },
  { key: 'unearned', label: 'Not earned' },
];

// A game played this recently counts as "still playing" in a new review
const STILL_PLAYING_DAYS = 14;

// ISO timestamp -> "YYYY-MM-DD" in the viewer's time zone (the form's date format)
function toLocalDate(iso) {
  if (!iso) {
    return '';
  }
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// Values for the game review form (AddReview.js), from what PSN knows about the game
function reviewPrefill(listGame, game) {
  const name = (listGame?.name || game?.name || '')
    .replace(/[™®©]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  const values = {
    name,
    platform: listGame?.platform || game?.platform || '',
    imageUrl: listGame?.imageUrl || game?.iconUrl || '',
    playedStart: toLocalDate(listGame?.firstPlayed),
  };
  if (listGame?.lastPlayed) {
    const daysSince = (Date.now() - new Date(listGame.lastPlayed).getTime()) / 86400000;
    if (daysSince <= STILL_PLAYING_DAYS) {
      values.playedEndOngoing = true;
    } else {
      values.playedEnd = toLocalDate(listGame.lastPlayed);
    }
  }
  return { type: 'games', values, source: 'PlayStation' };
}

function sortTrophies(trophies, sortKey, dir) {
  const sort = SORTS.find((s) => s.key === sortKey);
  const direction = dir === 'asc' ? 1 : -1;

  const hasValue = (trophy) => {
    return sort.value(trophy) != null;
  };
  const byValue = (a, b) => {
    return sort.compare(sort.value(a), sort.value(b)) * direction;
  };

  const ranked = trophies.filter(hasValue).sort((a, b) => {
    return byValue(a, b) || byName(a, b);
  });
  const unranked = trophies.filter((trophy) => {
    return !hasValue(trophy);
  }).sort(byName);
  console.log('ranked trophies:', ranked);
  console.log('unranked trophies:', unranked);
  const sorted = [...ranked, ...unranked];

  const isPlatinum = (trophy) => trophy.type === 'platinum';
  return [...sorted.filter(isPlatinum), ...sorted.filter((trophy) => !isPlatinum(trophy))];
}

function ReviewLink({ listGame, game, isAdmin }) {
  const existingReview = findEntryByName('games', listGame?.name || game?.name);
  if (existingReview) {
    return (
      <LinkButton to={`/media-reviews/games?open=${existingReview.id}`}>
        <span aria-hidden="true">★</span> View review
      </LinkButton>
    );
  }
  // The review form is admin-only, so only admins see this
  if (!isAdmin || !(listGame || game)) {
    return null;
  }
  return (
    <LinkButton
      to="/media-reviews/new?type=games"
      state={{ prefill: reviewPrefill(listGame, game) }}
    >
      <span aria-hidden="true">✎</span> Write a review
    </LinkButton>
  );
}

export default function PsnGameTrophies() {
  const { titleId } = useParams();
  const listGame = useLocation().state?.game; // from the game list, if opened from there
  const { user, isAdmin } = useAuth();
  const cacheName = `trophies:${titleId}`;
  // Response from the psn edge function; starts from this browser's saved copy
  const [data, setData] = useState(() => readCache(user.id, cacheName));
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [sortKey, setSortKey] = useState(SORTS[0].key);
  const [dir, setDir] = useState(SORTS[0].defaultDir);
  const [filter, setFilter] = useState('all');
  const [group, setGroup] = useState('all');
  const [reveal, setReveal] = useState(false);

  // Show a response and save it in this browser (only real trophy data is saved)
  const show = useCallback(
    (result) => {
      setData(result);
      if (result.status === 'ok') {
        writeCache(user.id, cacheName, result);
      }
    },
    [user.id, cacheName],
  );

  // Ask the server only when nothing is saved in this browser; after that, data
  // changes only when the user clicks Refresh
  useEffect(() => {
    if (readCache(user.id, cacheName)) {
      return undefined;
    }
    let cancelled = false;
    getPsnTrophies(titleId)
      .then((result) => {
        if (!cancelled) {
          show(result);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [titleId, user.id, cacheName, show]);

  const refresh = async () => {
    setRefreshing(true);
    setError('');
    try {
      show(await getPsnTrophies(titleId, true));
    } catch (err) {
      setError(err.message);
    } finally {
      setRefreshing(false);
    }
  };

  const game = data?.game;

  const shown = useMemo(() => {
    if (!game) {
      return [];
    }
    const filtered = game.trophies.filter(
      (t) =>
        (filter === 'all' || (filter === 'earned') === t.earned) &&
        (group === 'all' || t.groupId === group),
    );
    return sortTrophies(filtered, sortKey, dir);
  }, [game, filter, group, sortKey, dir]);

  const chooseSort = (key) => {
    setSortKey(key);
    setDir(SORTS.find((sort) => sort.key === key).defaultDir);
  };

  const currentSort = SORTS.find((s) => s.key === sortKey);
  const groupNames =
    game && game.groups.length > 1
      ? Object.fromEntries(game.groups.map((g) => [g.id, g.name]))
      : null;
  const hasHidden = game?.trophies.some((t) => t.hidden && !t.earned);

  let body;
  if (error && !data) {
    body = (
      <EmptyState>
        <ErrorText>{error}</ErrorText>
      </EmptyState>
    );
  } else if (!data) {
    body = (
      <EmptyState>
        <p>Loading trophies…</p>
      </EmptyState>
    );
  } else if (data.status === 'unlinked' || (data.status === 'expired' && !game)) {
    body = (
      <EmptyState>
        <p>
          {data.status === 'expired'
            ? 'Your PlayStation sign-in expired.'
            : 'Your PlayStation account is not connected.'}{' '}
          <Link to="/play-history">Go to Play History</Link> to connect it.
        </p>
      </EmptyState>
    );
  } else if (!game) {
    body = (
      <EmptyState>
        <p>This game has no trophies.</p>
      </EmptyState>
    );
  } else {
    body = (
      <>
        {data.status === 'expired' && (
          <Banner inset>
            Your PlayStation sign-in expired.{' '}
            <Link to="/play-history">Reconnect on Play History</Link> to refresh.
          </Banner>
        )}
        {(error || data.warning) && <Banner inset>{error || data.warning}</Banner>}
        <div className={styles.sortBar}>
          <SegmentedControl
            label="Sort trophies"
            options={SORTS}
            value={sortKey}
            onChange={chooseSort}
          />
          <button
            type="button"
            className={styles.direction}
            onClick={() => {
              setDir((d) => (d === 'asc' ? 'desc' : 'asc'));
            }}
            title="Reverse the order"
          >
            <span aria-hidden="true">⇅</span> {currentSort.dirLabels[dir]}
          </button>
        </div>

        <div className={styles.filterBar}>
          <SegmentedControl
            label="Show trophies"
            options={FILTERS}
            value={filter}
            onChange={setFilter}
          />
          {groupNames && (
            <select
              className={styles.select}
              value={group}
              onChange={(e) => {
                setGroup(e.target.value);
              }}
              aria-label="Content"
            >
              <option value="all">All content</option>
              {game.groups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
          )}
          {hasHidden && (
            <label className={styles.reveal}>
              <input
                type="checkbox"
                checked={reveal}
                onChange={(e) => {
                  setReveal(e.target.checked);
                }}
              />
              Reveal hidden trophies
            </label>
          )}
        </div>

        <ul className={styles.list}>
          {shown.map((trophy) => (
            <TrophyRow
              key={trophy.id}
              trophy={trophy}
              groupName={groupNames && groupNames[trophy.groupId]}
              reveal={reveal}
            />
          ))}
        </ul>
        {shown.length === 0 && (
          <EmptyState>
            <p>No trophies match these filters.</p>
          </EmptyState>
        )}
      </>
    );
  }

  return (
    <Page>
      <div className={styles.topbar}>
        <BackLink to="/play-history">← Play History</BackLink>
        <div className={styles.topbarActions}>
          {isAdmin && (
            <DebugPanel
              name={`psn-trophies-${titleId}`}
              saved={data}
              loadRaw={() => getPsnRaw(titleId)}
            />
          )}
          <ReviewLink listGame={listGame} game={game} isAdmin={isAdmin} />
        </div>
      </div>

      <Card>
        <TrophyHeader
          name={game?.name || listGame?.name || 'Trophies'}
          cover={listGame?.imageUrl || game?.iconUrl}
          platform={game?.platform || listGame?.platform}
          playMinutes={listGame?.playMinutes}
          updatedAt={data?.updatedAt}
          refreshing={refreshing}
          onRefresh={refresh}
          game={game}
        />
        {body}
      </Card>
    </Page>
  );
}
