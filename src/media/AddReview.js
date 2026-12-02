import React, { useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import BackLink from '../ui/BackLink';
import Page from '../ui/Page';
import PageHeader from '../ui/PageHeader';
import Card from '../ui/Card';
import Banner from '../ui/Banner';
import Button from '../ui/Button';
import { MEDIA_TYPES, TYPE_KEYS } from './mediaTypes';
import { emptyForm, toEntry, uniqueId } from './reviewForm';
import CommitDialog from './CommitDialog';
import CoverPreview from './CoverPreview';
import ReviewField from './ReviewField';
import ReviewTypeSwitch from './ReviewTypeSwitch';
import styles from './styles/AddReview.module.css';

export default function AddReview() {
  const [searchParams, setSearchParams] = useSearchParams();
  const type = TYPE_KEYS.includes(searchParams.get('type')) ? searchParams.get('type') : 'games';
  const config = MEDIA_TYPES[type];

  // Other pages can open the form with known values in the link state:
  // { prefill: { type, values, source } }, where values use the form's field keys
  const prefill = useLocation().state?.prefill;

  // One form per type, so switching types does not lose what was typed
  const [forms, setForms] = useState(() =>
    Object.fromEntries(
      TYPE_KEYS.map((key) => {
        const form = emptyForm(key);
        if (prefill?.type === key) {
          Object.entries(prefill.values).forEach(([field, value]) => {
            if (field in form && value != null) {
              form[field] = value;
            }
          });
        }
        return [key, form];
      }),
    ),
  );
  const [status, setStatus] = useState(null); // { type: 'error', message }
  const [imageFailed, setImageFailed] = useState(false);
  const [dialog, setDialog] = useState(null); // { path, content } while the dialog is open

  const form = forms[type];
  const entry = toEntry(type, form);

  const setType = (next) => {
    setSearchParams({ type: next }, { replace: true });
    setStatus(null);
    setImageFailed(false);
  };

  const update = (key) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForms((prev) => ({ ...prev, [type]: { ...prev[type], [key]: value } }));
    if (key === 'imageUrl') {
      setImageFailed(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setStatus(null);

    const range = config.fields.find((field) => field.type === 'range');
    const start = range && entry[range.startKey];
    const end = range && entry[range.endKey];
    if (start && end && end < start) {
      setStatus({ type: 'error', message: 'The end date must be on or after the start date.' });
      return;
    }

    setDialog({
      path: `${config.dir}/${uniqueId(type, entry)}.json`,
      content: `${JSON.stringify(entry, null, 2)}\n`,
    });
  };

  const clearForm = () => {
    setDialog(null);
    setForms((prev) => ({ ...prev, [type]: emptyForm(type) }));
    setImageFailed(false);
  };

  const backLink = (
    <div className={styles.backLink}>
      <BackLink to={`/media-reviews/${type}`}>View reviews →</BackLink>
    </div>
  );

  return (
    <Page>
      <div className={styles.narrow}>
        <PageHeader
          title="Add a Review"
          subtitle="Each review is saved as a file in the site’s GitHub repo."
          action={backLink}
        />

        <ReviewTypeSwitch value={type} onChange={setType} />

        <div className={styles.notices}>
          {prefill?.source && prefill.type === type && (
            <div className={styles.info}>
              Some fields are filled in from your {prefill.source} data. Check them before you
              save.
            </div>
          )}
          {status && <Banner tone="error">{status.message}</Banner>}
        </div>

        <div className={styles.grid}>
          <Card padded>
            <form className={styles.form} onSubmit={handleSubmit} key={type}>
              {config.fields.map((field) => (
                <ReviewField
                  key={field.key || field.startKey}
                  type={type}
                  field={field}
                  form={form}
                  update={update}
                />
              ))}

              <Button type="submit" fullWidth>
                Add {config.label}
              </Button>
            </form>
          </Card>

          <CoverPreview
            config={config}
            imageUrl={entry.imageUrl}
            failed={imageFailed}
            onError={() => {
              setImageFailed(true);
            }}
          />
        </div>
      </div>

      {dialog && (
        <CommitDialog
          path={dialog.path}
          content={dialog.content}
          onKeepEditing={() => {
            setDialog(null);
          }}
          onDone={clearForm}
        />
      )}
    </Page>
  );
}
