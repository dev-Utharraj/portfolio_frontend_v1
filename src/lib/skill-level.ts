import { formatYears } from "@/lib/format";
import type { Skill } from "@/types/api";

/** The usual words for a level, most specific first. The API stores the level as free text. */
const LEVELS: [RegExp, number][] = [
  [/expert|master|fluent|native/i, 100],
  [/advanced|proficient|professional|senior/i, 80],
  [/intermediate|competent|working|good/i, 60],
  [/basic|elementary|familiar/i, 40],
  [/beginner|novice|learning/i, 25],
];

/**
 * How far to fill the bar of a skill, and the text beside it: the stated level, else the years
 * compared with the longest one. Null when neither says how much, so no level is made up.
 */
export function skillLevel(skill: Skill, longestYears: number): { percent: number; label: string } | null {
  const { proficiency_level: level, years_of_experience: years } = skill;
  const stated = level?.match(/^\s*(\d{1,3})\s*%?\s*$/);
  const percent = stated
    ? Math.min(100, Number(stated[1]))
    : level
      ? LEVELS.find(([pattern]) => pattern.test(level))?.[1]
      : undefined;
  const label = [stated ? `${percent}%` : level, years ? formatYears(years) : null].filter(Boolean).join(", ");
  if (percent !== undefined) return { percent, label };
  return years ? { percent: (years / longestYears) * 100, label } : null;
}
