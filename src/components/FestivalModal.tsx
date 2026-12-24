import { useEffect, useMemo, type CSSProperties } from 'react';
import { CalendarDays, Check, PartyPopper, Sparkles, X } from 'lucide-react';
import { daysUntil, festivalsByUpcoming, scheduleLabel } from '../../shared/festivals.js';
import type { FestivalDef, FestivalMode } from '../types';

type FestivalModalProps = {
  open: boolean;
  mode: FestivalMode;
  active: FestivalDef | null;
  auto: FestivalDef | null;
  today: Date;
  onSelect: (mode: FestivalMode) => void;
  onClose: () => void;
};

export function FestivalModal({ open, mode, active, auto, today, onSelect, onClose }: FestivalModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [open, onClose]);

  const ordered = useMemo(() => festivalsByUpcoming(today) as FestivalDef[], [today]);

  if (!open) return null;

  const pick = (next: FestivalMode) => {
    onSelect(next);
    onClose();
  };

  return (
    <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal modal--festival" role="dialog" aria-modal="true" aria-labelledby="festival-title">
        <div className="modal__glow modal__glow--festival" aria-hidden="true" />
        <div className="modal__head">
          <div>
            <div className="eyebrow">Office celebrations</div>
            <h2 id="festival-title">Festivals around the year</h2>
            <p>
              The office dresses itself for Diwali, Christmas, Holi, Eid and every major Indian festival automatically.
              Pick any celebration to preview its lights, decor and centrepiece right now.
            </p>
          </div>
          <button type="button" className="icon-btn modal__close" onClick={onClose} aria-label="Close">
            <X size={17} />
          </button>
        </div>

        <div className="festival-auto-row">
          <button
            type="button"
            className={`festival-auto-card${mode === 'auto' ? ' is-active' : ''}`}
            onClick={() => pick('auto')}
            aria-pressed={mode === 'auto'}
          >
            <span className="festival-auto-card__icon">
              <CalendarDays size={18} />
            </span>
            <span className="festival-auto-card__body">
              <strong>Follow the calendar</strong>
              <em>
                {auto
                  ? `${auto.name} is live today`
                  : 'No festival today — the next celebration is on its way'}
              </em>
            </span>
            {mode === 'auto' && (
              <span className="festival-auto-card__check">
                <Check size={14} />
              </span>
            )}
          </button>
          <button
            type="button"
            className={`festival-auto-card${mode === 'off' ? ' is-active' : ''}`}
            onClick={() => pick('off')}
            aria-pressed={mode === 'off'}
          >
            <span className="festival-auto-card__icon festival-auto-card__icon--muted">
              <PartyPopper size={18} />
            </span>
            <span className="festival-auto-card__body">
              <strong>No decorations</strong>
              <em>Keep the plain studio all year</em>
            </span>
            {mode === 'off' && (
              <span className="festival-auto-card__check">
                <Check size={14} />
              </span>
            )}
          </button>
        </div>

        <div className="festival-grid">
          {ordered.map((f) => {
            const isAutoToday = auto?.id === f.id;
            const isPreview = mode === f.id;
            const selected = isPreview || (mode === 'auto' && isAutoToday);
            const until = daysUntil(f, today);
            const when = scheduleLabel(f, today);
            return (
              <button
                key={f.id}
                type="button"
                className={`festival-card${selected ? ' is-active' : ''}${isAutoToday ? ' is-today' : ''}`}
                style={{ '--f-accent': f.accent, '--f-accent2': f.accent2 } as CSSProperties}
                onClick={() => pick(f.id)}
                aria-pressed={selected}
              >
                <span className="festival-card__emoji" aria-hidden="true">
                  {f.emoji}
                </span>
                <span className="festival-card__body">
                  <span className="festival-card__title">
                    <strong>{f.name}</strong>
                    {isAutoToday && <em className="festival-card__badge">Today</em>}
                    {isPreview && <em className="festival-card__badge festival-card__badge--preview">Preview</em>}
                  </span>
                  <span className="festival-card__blurb">{f.blurb}</span>
                  <span className="festival-card__when">
                    <CalendarDays size={11} />
                    {when}
                    {!isAutoToday && until > 0 && until < 400 ? ` · in ${until} day${until === 1 ? '' : 's'}` : ''}
                  </span>
                </span>
                {selected && (
                  <span className="festival-card__check">
                    <Check size={13} />
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="festival-foot">
          <Sparkles size={13} />
          <span>
            {active
              ? `${active.name} is decorating the office now${active.note ? ` · ${active.note}` : ''}.`
              : 'Decorations are off. The office is still fully operational.'}
          </span>
        </div>
        <p className="modal__note festival-note">
          Fixed national and seasonal festivals repeat every year; lunar festival dates follow the Indian calendar for
          2026–2028. With “Disable animations” on, decorations stay in a calm still pose.
        </p>
      </div>
    </div>
  );
}
