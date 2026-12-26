import { useState, type CSSProperties } from 'react';
import { OUTCOME_STAGES } from '../data/cdg';
import { computeStageLifts } from '../utils/cdg';

// Preserves the exact interactive before/after range slider & 8-stage lift bar.
// Visual contrast is conceptual (Theory -> Production Readiness) pending Gate G1 final sign-off.
export function Whitening() {
  const [pos, setPos] = useState(86);
  const lifts = computeStageLifts(pos, OUTCOME_STAGES.length);

  return (
    <section id="outcomes" className="sec">
      <div className="wrap ba__in">
        <div className="ba__copy">
          <p className="eyebrow">Learning outcomes preview</p>
          <h2 className="h2" data-split>
            Drag to see <em>industry</em> readiness
          </h2>
          <p className="lead" data-reveal>
            Conceptual preview showing how structured talks, architecture labs, and
            hackathons move students from classroom theory to production habits.
          </p>
          <div className="shade" data-reveal>
            <ol
              className="shade__bar"
              aria-label="Progression guide from theory to production readiness"
            >
              {OUTCOME_STAGES.map((s, i) => (
                <li
                  key={s.color}
                  style={{ '--c': s.color, '--lift': lifts[i] } as CSSProperties}
                  data-tag={s.tag}
                />
              ))}
            </ol>
            <p className="shade__note">
              Concept slot pending final learning-outcomes visual specification.
            </p>
          </div>
          <a className="btn" href="#plan">
            Plan a campus lab
            <span className="btn__ic">
              <svg aria-hidden="true">
                <use href="#i-arrow" />
              </svg>
            </span>
          </a>
        </div>

        <div
          className="compare"
          data-compare
          data-open
          style={{ '--pos': `${pos}%` } as CSSProperties}
        >
          <div className="compare__before cdg-outcome-canvas cdg-outcome-canvas--before">
            <div className="cdg-outcome-box">
              <p className="cdg-outcome-kicker">Before · Classroom baseline</p>
              <h3>Isolated concepts &amp; static slides</h3>
              <ul className="cdg-outcome-lines">
                <li>
                  <span className="cdg-outcome-dot" aria-hidden="true" />
                  Theory without production trade-offs
                </li>
                <li>
                  <span className="cdg-outcome-dot" aria-hidden="true" />
                  Toy datasets &amp; textbook schemas
                </li>
                <li>
                  <span className="cdg-outcome-dot" aria-hidden="true" />
                  Limited feedback from working engineers
                </li>
              </ul>
            </div>
          </div>

          <div className="compare__after cdg-outcome-canvas cdg-outcome-canvas--after">
            <div className="cdg-outcome-box">
              <p className="cdg-outcome-kicker">After · Practitioner-led</p>
              <h3>Architecture thinking &amp; real workflows</h3>
              <ul className="cdg-outcome-lines">
                <li>
                  <span className="cdg-outcome-dot" aria-hidden="true" />
                  Live system architecture whiteboarding
                </li>
                <li>
                  <span className="cdg-outcome-dot" aria-hidden="true" />
                  High-scale query optimization habits
                </li>
                <li>
                  <span className="cdg-outcome-dot" aria-hidden="true" />
                  Curated micro-resources &amp; clear next steps
                </li>
              </ul>
            </div>
          </div>

          <span className="compare__line" aria-hidden="true">
            <span className="compare__knob">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m9 6-6 6 6 6M15 6l6 6-6 6" />
              </svg>
            </span>
          </span>
          <span className="compare__lab compare__lab--b" aria-hidden="true">
            Theory
          </span>
          <span className="compare__lab compare__lab--a" aria-hidden="true">
            Ready
          </span>
          <input
            type="range"
            min={0}
            max={100}
            value={pos}
            onChange={(e) => setPos(Number(e.target.value))}
            aria-label="Compare classroom baseline and industry readiness"
          />
        </div>
      </div>

      <div className="band" data-walker aria-hidden="true">
        <svg viewBox="0 0 1440 230"></svg>
      </div>
    </section>
  );
}
