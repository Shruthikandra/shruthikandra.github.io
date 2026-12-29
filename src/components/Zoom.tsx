'use client';

import { useEffect } from 'react';
import { startZoom } from '@/zoom/zoom';
import { email, name, resume, stops } from '@/content';

export function Zoom() {
  useEffect(() => startZoom(), []);
  return (
    <header className="trip" id="top">
      <div className="stage">
        <canvas
          id="sky"
          role="img"
          aria-label="One long zoom: from the Earth down to a rooftop in Bengaluru, back up and along with a plane to England, then down to a microscope and the inside of a cell."
        />
        <nav aria-label="Main">
          <a href="#top">{name}</a>
          <a href="#work">Work</a>
          <a href="#contact">Contact</a>
          <a className="btn" href={resume}>
            Resume
          </a>
        </nav>
        {stops.map((stop, i) => (
          <section className={i ? 'say' : 'say on'} key={stop.tab}>
            {stop.when && <p className="when">{stop.when}</p>}
            {i ? <h2>{stop.title}</h2> : <h1>{stop.title}</h1>}
            <p>{stop.text}</p>
            {i === stops.length - 1 && (
              <p>
                <a className="btn" href={`mailto:${email}`}>
                  Email me
                </a>
              </p>
            )}
          </section>
        ))}
        <span className="tag" aria-hidden="true">
          Bengaluru
        </span>
        <span className="tag" aria-hidden="true">
          Hertfordshire
        </span>
        <p className="scale" aria-hidden="true">
          <b id="wide">20,000 km</b>across this view
        </p>
        <div className="map" role="group" aria-label="Jump to a part">
          {stops.map((stop, i) => (
            <button type="button" key={stop.tab} aria-current={i ? undefined : 'step'}>
              <span>{stop.tab}</span>
            </button>
          ))}
        </div>
      </div>
    </header>
  );
}
