const SECOND_MS = 1000;
const MINUTE_MS = SECOND_MS * 60;
const HOUR_MS = MINUTE_MS * 60;
const DAY_MS = HOUR_MS * 24;
const MONTH_MS = DAY_MS * 30;
const YEAR_MS = DAY_MS * 365;

const MS_SCALES = [SECOND_MS, MINUTE_MS, HOUR_MS, DAY_MS, MONTH_MS, YEAR_MS];

const MS_SHORT_SCALES_MAP = {
  [SECOND_MS]: 's',
  [MINUTE_MS]: 'm',
  [HOUR_MS]: 'h',
  [DAY_MS]: 'd',
  [MONTH_MS]: 'm',
  [YEAR_MS]: 'y',
};

const MS_SCALES_MAP = {
  [SECOND_MS]: 'second',
  [MINUTE_MS]: 'minute',
  [HOUR_MS]: 'hour',
  [DAY_MS]: 'day',
  [MONTH_MS]: 'month',
  [YEAR_MS]: 'year',
};

export const msToDate = (ms: number, short: boolean = false) => {
  const scale = MS_SCALES.toReversed().find((scale) => ms / scale > 1);

  if (!scale)
    return `${ms} ${short ? 'ms' : `millisecond${ms === 1 ? '' : 's'}`}`;

  const value = Math.round(ms / scale);

  return `${value} ${(short ? MS_SHORT_SCALES_MAP : MS_SCALES_MAP)[scale]}${
    short ? '' : `${value === 1 ? '' : 's'}`
  }`;
};

/** "13d 4h", "5h 12m", "8m", "< 1m" — the two largest units, for countdowns. */
export const formatDuration = (ms: number) => {
  const totalMinutes = Math.max(0, Math.floor(ms / MINUTE_MS));

  if (totalMinutes < 1) return '< 1m';

  const days = Math.floor(totalMinutes / (DAY_MS / MINUTE_MS));
  const hours = Math.floor((totalMinutes % (DAY_MS / MINUTE_MS)) / 60);
  const minutes = totalMinutes % 60;

  if (days) return hours ? `${days}d ${hours}h` : `${days}d`;
  if (hours) return minutes ? `${hours}h ${minutes}m` : `${hours}h`;

  return `${minutes}m`;
};
