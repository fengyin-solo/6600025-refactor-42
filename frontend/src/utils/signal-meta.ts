import type { DbcMessage, DbcSignal } from '../types';

export interface SignalDisplayMeta {
  unit: string;
  minValue: number;
  maxValue: number;
  color: string;
}

const DEFAULT_COLORS = [
  'bg-blue-500',
  'bg-green-500',
  'bg-red-500',
  'bg-yellow-500',
  'bg-purple-500',
  'bg-cyan-500',
  'bg-pink-500',
  'bg-orange-500'
];

const CHART_COLORS = ['#06b6d4', '#22c55e', '#ef4444', '#eab308', '#a855f7'];

const FALLBACK_META: SignalDisplayMeta = {
  unit: '',
  minValue: 0,
  maxValue: 100,
  color: 'bg-cyan-500'
};

export class SignalMetaService {
  private dbcMessages: Map<number, DbcMessage> = new Map();
  private customMeta: Map<string, Partial<SignalDisplayMeta>> = new Map();
  private colorIndex: Map<string, number> = new Map();
  private nextColorIdx = 0;

  setDbcMessages(messages: Map<number, DbcMessage>) {
    this.dbcMessages = messages;
    this.colorIndex.clear();
    this.nextColorIdx = 0;
    for (const msg of messages.values()) {
      for (const sig of msg.signals) {
        if (!this.colorIndex.has(sig.name)) {
          this.colorIndex.set(sig.name, this.nextColorIdx++);
        }
      }
    }
  }

  setCustomMeta(name: string, meta: Partial<SignalDisplayMeta>) {
    this.customMeta.set(name, meta);
  }

  getSignalDef(name: string): DbcSignal | null {
    for (const msg of this.dbcMessages.values()) {
      const found = msg.signals.find(s => s.name === name);
      if (found) return found;
    }
    return null;
  }

  getMeta(name: string): SignalDisplayMeta {
    const def = this.getSignalDef(name);
    const custom = this.customMeta.get(name) || {};
    const colorIdx = this.colorIndex.get(name) ?? -1;

    let color: string;
    if (custom.color) {
      color = custom.color;
    } else if (colorIdx >= 0) {
      color = DEFAULT_COLORS[colorIdx % DEFAULT_COLORS.length];
    } else {
      color = FALLBACK_META.color;
    }

    return {
      unit: custom.unit ?? def?.unit ?? FALLBACK_META.unit,
      minValue: custom.minValue ?? def?.minValue ?? FALLBACK_META.minValue,
      maxValue: custom.maxValue ?? def?.maxValue ?? FALLBACK_META.maxValue,
      color
    };
  }

  getUnit(name: string): string {
    return this.getMeta(name).unit;
  }

  getColor(name: string): string {
    return this.getMeta(name).color;
  }

  getChartColor(name: string): string {
    const idx = this.colorIndex.get(name) ?? -1;
    return idx >= 0 ? CHART_COLORS[idx % CHART_COLORS.length] : CHART_COLORS[0];
  }

  getChartColors(names: string[]): string[] {
    return names.map(n => this.getChartColor(n));
  }

  getPercent(name: string, value: number): number {
    const meta = this.getMeta(name);
    if (meta.maxValue === meta.minValue) return 50;
    return Math.max(0, Math.min(100, ((value - meta.minValue) / (meta.maxValue - meta.minValue)) * 100));
  }

  formatValue(name: string, value: number): string {
    const meta = this.getMeta(name);
    const formatted = typeof value === 'number' ? value.toFixed(1) : String(value);
    return meta.unit ? `${formatted} ${meta.unit}` : formatted;
  }
}

export const signalMetaService = new SignalMetaService();
