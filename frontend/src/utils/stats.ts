import type { CanFrame, BusStats } from '../types';

export interface StatsRule {
  name: keyof BusStats;
  calculate: (frame: CanFrame, current: BusStats) => number;
}

const DEFAULT_RULES: StatsRule[] = [
  {
    name: 'totalFrames',
    calculate: (_frame, current) => current.totalFrames + 1
  },
  {
    name: 'rxCount',
    calculate: (frame, current) => current.rxCount + (frame.direction === 'RX' ? 1 : 0)
  },
  {
    name: 'txCount',
    calculate: (frame, current) => current.txCount + (frame.direction === 'TX' ? 1 : 0)
  },
  {
    name: 'errorCount',
    calculate: (_frame, current) => current.errorCount
  },
  {
    name: 'busLoad',
    calculate: (_frame, _current) => 15 + Math.random() * 30
  },
  {
    name: 'lastUpdate',
    calculate: (_frame, _current) => Date.now()
  }
];

export function createEmptyStats(): BusStats {
  return {
    totalFrames: 0,
    rxCount: 0,
    txCount: 0,
    errorCount: 0,
    busLoad: 0,
    lastUpdate: Date.now()
  };
}

export class BusStatsService {
  private rules: StatsRule[];

  constructor(rules: StatsRule[] = DEFAULT_RULES) {
    this.rules = rules;
  }

  setRules(rules: StatsRule[]) {
    this.rules = rules;
  }

  getRules(): StatsRule[] {
    return [...this.rules];
  }

  addFrame(stats: BusStats, frame: CanFrame): BusStats {
    const next: BusStats = { ...stats };
    for (const rule of this.rules) {
      (next as any)[rule.name] = rule.calculate(frame, stats);
    }
    return next;
  }

  reset(): BusStats {
    return createEmptyStats();
  }

  busLoadPercent(stats: BusStats): string {
    return stats.busLoad.toFixed(1);
  }
}

export const busStatsService = new BusStatsService();
