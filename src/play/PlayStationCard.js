import React, { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import DebugPanel from '../components/DebugPanel';
import Banner from '../ui/Banner';
import Button from '../ui/Button';
import EmptyState from '../ui/EmptyState';
import ErrorText from '../ui/ErrorText';
import ConnectPanel from './ConnectPanel';
import GameList from './GameList';
import { getPsnGames, getPsnRaw, unlinkPsn } from './psnApi';
import { clearCache, readCache, writeCache } from './psnCache';
import { formatDate, formatHours } from './format';
import styles from './styles/PlayStationCard.module.css';

export default function PlayStationCard() {
  const { user, isAdmin } = useAuth();
  // Response from the psn edge function; starts from this browser's saved copy
  const [data, setData] = useState(() => readCache(user.id, 'games'));
  const [loadError, setLoadError] = useState('');
  const [busy, setBusy] = useState(''); // 'refresh' | 'disconnect' while working
  const [reconnecting, setReconnecting] = useState(false);

  // Show a response and save it in this browser ("unlinked" is not saved, so a
  // connection made on another device shows up here)
  const show = useCallback(
    (result) => {
      setData(result);
      if (result.status !== 'unlinked') {
        writeCache(user.id, 'games', result);
      }
    },
    [user.id],
  );

  const load = useCallback(
    async (refresh = false) => {
      setLoadError('');
      try {
        show(await getPsnGames(refresh));
      } catch (err) {
        setLoadError(err.message);
      }
      console.log('data', show);
    },
    [show],
  );

  // Ask the server only when nothing is saved in this browser; after that, data
  // changes only when the user clicks Refresh
  useEffect(() => {
    if (!readCache(user.id, 'games')) {
      load();
    }
  }, [load, user.id]);

  const refresh = async () => {
    setBusy('refresh');
    await load(true);
    setBusy('');
  };

  const disconnect = async () => {
    if (
      !window.confirm(
        'Disconnect your PlayStation account? This deletes your saved token and game list.',
      )
    ) {
      return;
    }
    setBusy('disconnect');
    try {
      setData(await unlinkPsn());
      clearCache(user.id);
      setReconnecting(false);
    } catch (err) {
      setLoadError(err.message);
    } finally {
      setBusy('');
    }
  };

  const connected = (result) => {
    // A new connection can be a different PSN account, so drop saved trophies too
    clearCache(user.id);
    show(result);
    setReconnecting(false);
  };

  const cancelReconnect = () => {
    setReconnecting(false);
  };

  if (!data) {
    return (
      <EmptyState>
        {loadError ? (
          <>
            <ErrorText>{loadError}</ErrorText>
            <Button
              onClick={() => {
                load();
              }}
            >
              Try again
            </Button>
          </>
        ) : (
          <p>Loading your PlayStation history…</p>
        )}
      </EmptyState>
    );
  }

  if (data.status === 'unlinked') {
    return <ConnectPanel onConnected={connected} />;
  }

  const { games = [], updatedAt, status, warning } = data;
  const expired = status === 'expired';
  const totalMinutes = games.reduce((sum, game) => sum + (game.playMinutes || 0), 0);

  return (
    <>
      {expired && (
        <Banner inset>
          Your PlayStation sign-in expired. Reconnect to update your game list.
        </Banner>
      )}
      {(warning || loadError) && <Banner inset>{loadError || warning}</Banner>}

      {(expired || reconnecting) && (
        <ConnectPanel
          reconnect
          onConnected={connected}
          onCancel={expired ? undefined : cancelReconnect}
        />
      )}

      <div className={styles.stats}>
        <div>
          <span className={styles.statValue}>{games.length.toLocaleString()}</span>
          <span className={styles.statLabel}>games</span>
        </div>
        <div>
          <span className={styles.statValue}>{formatHours(totalMinutes)}</span>
          <span className={styles.statLabel}>played</span>
        </div>
        <div className={styles.actions}>
          <span className={styles.updated}>Updated {formatDate(updatedAt)}</span>
          {!expired && (
            <Button variant="text" onClick={refresh} disabled={!!busy}>
              {busy === 'refresh' ? 'Refreshing…' : 'Refresh'}
            </Button>
          )}
          {!expired && !reconnecting && (
            <Button
              variant="text"
              onClick={() => {
                setReconnecting(true);
              }}
              disabled={!!busy}
            >
              Reconnect
            </Button>
          )}
          <Button variant="danger" onClick={disconnect} disabled={!!busy}>
            {busy === 'disconnect' ? 'Disconnecting…' : 'Disconnect'}
          </Button>
          {isAdmin && <DebugPanel name="psn-games" saved={data} loadRaw={() => getPsnRaw()} />}
        </div>
      </div>

      {games.length > 0 ? (
        <GameList games={games} />
      ) : (
        <EmptyState>
          <p>No PlayStation games found on this account.</p>
        </EmptyState>
      )}
    </>
  );
}
