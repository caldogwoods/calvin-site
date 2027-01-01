import React from 'react';
import CoverThumb from '../game-library/CoverThumb';
import Card from '../ui/Card';
import EmptyState from '../ui/EmptyState';
import topGames from './top-games/2026.json';
import styles from './styles/TopGames2026.module.css';

// A personal ranking that does not use the review files. To change it, edit
// top-games/2026.json. The first game is #1, and each game looks like this:
//   { "title": "Game title", "imageUrl": "https://..." }
export default function TopGames2026() {
  if (topGames.length === 0) {
    return (
      <Card>
        <EmptyState icon="🏆" title="Top 10 Games 2026 is coming soon">
          <p>Nothing here yet. Check back later.</p>
        </EmptyState>
      </Card>
    );
  }

  return (
    <Card>
      <ol className={styles.list}>
        {topGames.map((game, index) => (
          <li key={game.title} className={styles.game}>
            <span className={styles.rank}>{index + 1}</span>
            <CoverThumb src={game.imageUrl} size="lg" />
            <span className={styles.title}>{game.title}</span>
          </li>
        ))}
      </ol>
    </Card>
  );
}
