// The chart on the ship's page: the last leg and the next, cut out of the same map.
import { useRef } from 'react';
import { useApp } from '../AppContext';
import type { Trip } from '../ship/voyage';
import { useWidth } from '../useWidth';
import { chartBox, VoyageLayer } from './Voyage';
import { useFonts } from './useFonts';

const ASPECT = 196 / 358;
export function Chart({ trip }: { trip: Trip }) {
  const { settings } = useApp();
  const ref = useRef<SVGSVGElement>(null), width = useWidth(ref) || 358, fonts = useFonts();
  const { plan, next, reached, names } = trip;
  const over = !next && reached.length > 0, box = chartBox(reached, next, over ? 1 : ASPECT);
  return (
    <svg ref={ref} className="mp" viewBox={box.map(v => v.toFixed(2)).join(' ')} aria-hidden="true">
      <VoyageLayer key={fonts} box={box} u={box[2] / width} scale={settings.fontScale} reached={reached} next={next} sailing={trip.sailing} names={names} show="near" port={plan.start.it} inset={over ? 'small' : null} />
    </svg>
  );
}
