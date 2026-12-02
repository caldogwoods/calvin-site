import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Card from '../ui/Card';
import VisuallyHidden from '../ui/VisuallyHidden';
import { MEDIA_TYPES } from './mediaTypes';
import { ComingSoon } from './MediaReviews';
import ReviewCell from './ReviewCell';
import ReviewDetails from './ReviewDetails';
import { isMissing } from './reviewValues';
import styles from './styles/ReviewTable.module.css';

// One sortable, expandable table for any review type. Columns and details come
// from mediaTypes.js; entries are the .json files in that type's folder.

const ARIA_SORT = { asc: 'ascending', desc: 'descending' };

// Date columns do not wrap, and the range column lays out as a row on phones
const KIND_CLASSES = {
  date: styles.dateColumn,
  range: `${styles.dateColumn} ${styles.rangeColumn}`,
};

function compareValues(a, b) {
  if (typeof a === 'number' && typeof b === 'number') {
    return a - b;
  }
  return String(a).localeCompare(String(b), undefined, { sensitivity: 'base', numeric: true });
}

function CoverImage({ src, alt, icon }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <div className={`${styles.image} ${styles.imagePlaceholder}`} aria-hidden="true">
        {icon}
      </div>
    );
  }
  return (
    <img
      className={styles.image}
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => {
        setFailed(true);
      }}
    />
  );
}

function SortHeader({ column, sort, onSort }) {
  const active = sort.key === column.key;
  return (
    <th className={KIND_CLASSES[column.kind]} aria-sort={active ? ARIA_SORT[sort.dir] : 'none'}>
      <button
        type="button"
        className={active ? `${styles.sortButton} ${styles.active}` : styles.sortButton}
        onClick={() => {
          onSort(column);
        }}
      >
        {column.label}
        <span className={styles.sortArrow} aria-hidden="true">
          {active && sort.dir === 'desc' ? '▼' : '▲'}
        </span>
      </button>
    </th>
  );
}

function ReviewRow({ type, config, entry, isOpen, isLinked, onToggle, canEdit }) {
  const [nameColumn, ...otherColumns] = config.columns;
  const detailsId = `details-${type}-${entry.id}`;

  const rowClasses = [styles.row];
  if (isOpen) {
    rowClasses.push(styles.open);
  }
  if (isLinked) {
    rowClasses.push(styles.linked);
  }

  return (
    <>
      <tr
        id={`row-${type}-${entry.id}`}
        className={rowClasses.join(' ')}
        onClick={() => {
          onToggle(entry.id);
        }}
      >
        <td>
          <button
            type="button"
            className={styles.rowToggle}
            aria-expanded={isOpen}
            aria-controls={detailsId}
            onClick={(e) => {
              // The row's own click handler toggles it
              e.stopPropagation();
              onToggle(entry.id);
            }}
          >
            <span className={styles.chevron} aria-hidden="true">
              ›
            </span>
            <span className={styles.name}>{entry[nameColumn.key]}</span>
          </button>
        </td>
        {otherColumns.map((column) => (
          <td key={column.key} className={KIND_CLASSES[column.kind]} data-label={column.label}>
            <ReviewCell column={column} entry={entry} />
          </td>
        ))}
        <td className={styles.imageColumn}>
          <CoverImage
            src={entry.imageUrl}
            alt={`${entry[nameColumn.key]} ${config.imageLabel.toLowerCase()}`}
            icon={config.icon}
          />
        </td>
      </tr>
      {isOpen && (
        <tr className={styles.detailsRow} id={detailsId}>
          <td colSpan={config.columns.length + 1}>
            <ReviewDetails config={config} entry={entry} canEdit={canEdit} />
          </td>
        </tr>
      )}
    </>
  );
}

export default function ReviewTable({ type }) {
  const config = MEDIA_TYPES[type];
  const { entries, columns } = config;
  const [nameColumn] = columns;
  const { isAdmin } = useAuth();

  // Newest first by the date range column, if the type has one
  const [sort, setSort] = useState(() => {
    const range = columns.find((column) => column.kind === 'range');
    return range ? { key: range.key, dir: 'desc' } : { key: nameColumn.key, dir: 'asc' };
  });
  // ?open=<id> opens that row and scrolls to it (used by links from other pages)
  const [searchParams] = useSearchParams();
  const openId = searchParams.get('open');
  const [expanded, setExpanded] = useState(() => new Set(openId ? [openId] : []));

  useEffect(() => {
    if (!openId) {
      return;
    }
    setExpanded((prev) => new Set(prev).add(openId));
    const row = document.getElementById(`row-${type}-${openId}`);
    if (row) {
      row.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [openId, type]);

  const toggleExpanded = (id) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const sorted = useMemo(() => {
    const factor = sort.dir === 'asc' ? 1 : -1;
    return [...entries].sort((a, b) => {
      const av = a[sort.key];
      const bv = b[sort.key];
      // Missing values always go last, whichever direction
      if (isMissing(av) && isMissing(bv)) {
        return 0;
      }
      if (isMissing(av)) {
        return 1;
      }
      if (isMissing(bv)) {
        return -1;
      }
      return compareValues(av, bv) * factor;
    });
  }, [entries, sort]);

  if (entries.length === 0) {
    return <ComingSoon icon={config.icon} title={config.title} />;
  }

  const handleSort = (column) => {
    setSort((prev) =>
      prev.key === column.key
        ? { key: column.key, dir: prev.dir === 'asc' ? 'desc' : 'asc' }
        : { key: column.key, dir: column.defaultDir },
    );
  };

  const [one, many, verb] = config.count;

  return (
    <>
      <p className={styles.subtitle}>
        {entries.length} {entries.length === 1 ? one : many} {verb}
      </p>

      <Card>
        <table className={styles.table}>
          <thead>
            <tr>
              {columns.map((column) => (
                <SortHeader key={column.key} column={column} sort={sort} onSort={handleSort} />
              ))}
              <th className={styles.imageColumn}>
                <VisuallyHidden>{config.imageLabel}</VisuallyHidden>
              </th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((entry) => (
              <ReviewRow
                key={entry.id}
                type={type}
                config={config}
                entry={entry}
                isOpen={expanded.has(entry.id)}
                isLinked={entry.id === openId}
                onToggle={toggleExpanded}
                canEdit={isAdmin}
              />
            ))}
          </tbody>
        </table>
      </Card>
    </>
  );
}
