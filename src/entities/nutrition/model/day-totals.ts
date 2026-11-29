import type {
  Day,
  FoodEntry,
  Nutrients,
  Totals,
} from '@/entities/nutrition/model/diary';

const tenth = (value: number) => Math.round(value * 10) / 10;

export function sumTotals(rows: readonly Nutrients[]): Totals {
  const sum = rows.reduce<Totals>(
    (total, row) => ({
      caloriesKcal: total.caloriesKcal + row.caloriesKcal,
      proteinG: total.proteinG + (row.proteinG ?? 0),
      fatG: total.fatG + (row.fatG ?? 0),
      carbsG: total.carbsG + (row.carbsG ?? 0),
    }),
    { caloriesKcal: 0, proteinG: 0, fatG: 0, carbsG: 0 },
  );
  return {
    caloriesKcal: sum.caloriesKcal,
    proteinG: tenth(sum.proteinG),
    fatG: tenth(sum.fatG),
    carbsG: tenth(sum.carbsG),
  };
}

export function remainingOf(target: Totals, eaten: Totals): Totals {
  return {
    caloriesKcal: target.caloriesKcal - eaten.caloriesKcal,
    proteinG: tenth(target.proteinG - eaten.proteinG),
    fatG: tenth(target.fatG - eaten.fatG),
    carbsG: tenth(target.carbsG - eaten.carbsG),
  };
}

function withEntries(day: Day, entries: FoodEntry[]): Day {
  const totals = sumTotals(entries);
  return {
    ...day,
    entries,
    totals,
    remaining: day.target ? remainingOf(day.target, totals) : null,
  };
}

export function withEntry(day: Day, entry: FoodEntry): Day {
  const exists = day.entries.some((item) => item.id === entry.id);
  return withEntries(
    day,
    exists
      ? day.entries.map((item) => (item.id === entry.id ? entry : item))
      : [...day.entries, entry],
  );
}

export function withoutEntry(day: Day, id: string): Day {
  return withEntries(
    day,
    day.entries.filter((item) => item.id !== id),
  );
}
