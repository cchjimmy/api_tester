function percent(x: number, min: number, max: number): number {
  return (x - min) / (max - min);
}
function wrap(x: number, min: number, max: number): number {
  return ((((x - min) % (max - min)) + (max - min)) % (max - min)) + min;
}

type StarSigns =
  | "Aries"
  | "Taurus"
  | "Gemini"
  | "Cancer"
  | "Leo"
  | "Virgo"
  | "Libra"
  | "Scorpio"
  | "Sagittarius"
  | "Capricorn"
  | "Aquarius"
  | "Pisces";

const starSigns: StarSigns[] = [
  "Aries",
  "Taurus",
  "Gemini",
  "Cancer",
  "Leo",
  "Virgo",
  "Libra",
  "Scorpio",
  "Sagittarius",
  "Capricorn",
  "Aquarius",
  "Pisces",
];

const StarSignStarts: Record<StarSigns, { month: number; day: number }> = {
  Aries: { month: 3, day: 21 },
  Taurus: { month: 4, day: 20 },
  Gemini: { month: 5, day: 21 },
  Cancer: { month: 6, day: 21 },
  Leo: { month: 7, day: 23 },
  Virgo: { month: 8, day: 23 },
  Libra: { month: 9, day: 23 },
  Scorpio: { month: 10, day: 23 },
  Sagittarius: { month: 11, day: 22 },
  Capricorn: { month: 12, day: 22 },
  Aquarius: { month: 1, day: 20 },
  Pisces: { month: 2, day: 19 },
};

export function getStarSign(birthday: Date): string {
  const birthyear = birthday.getUTCFullYear();
  const birthmonth = birthday.getUTCMonth(); // 0 - 11
  const index = wrap(
    birthmonth - StarSignStarts[starSigns[0]].month + 1,
    0,
    12,
  );
  const sign = starSigns[index]; // rough estimate of sign

  // confirms with table
  const startDate = StarSignStarts[sign];
  let startYear = birthyear;
  let endYear = birthyear;
  if (sign == "Capricorn") {
    if (birthmonth == 11) {
      endYear++;
    } else if (birthmonth == 0) {
      startYear--;
    }
  }
  const nextStartDate = StarSignStarts[starSigns[wrap(index + 1, 0, 12)]];
  const p = percent(
    birthday.valueOf(),
    new Date(`${startYear}-${startDate.month}-${startDate.day}`).valueOf(),
    new Date(
      `${endYear}-${nextStartDate.month}-${nextStartDate.day - 1}`,
    ).valueOf(),
  );
  return starSigns[wrap(index + Math.floor(p), 0, 12)];
}
