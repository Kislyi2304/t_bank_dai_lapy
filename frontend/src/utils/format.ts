export function formatNumber(amount: number): string {
  return new Intl.NumberFormat('ru-RU').format(Math.round(amount));
}

export function formatRub(amount: number): string {
  return `${formatNumber(amount)} BYN`;
}

export function formatAge(ageMonths: number): string {
  if (ageMonths < 12) {
    const m = Math.max(1, ageMonths);
    if (m === 1) return '1 месяц';
    if (m >= 2 && m <= 4) return `${m} месяца`;
    return `${m} месяцев`;
  }
  const years = Math.floor(ageMonths / 12);
  const rem = ageMonths % 12;
  const yearWord =
    years % 10 === 1 && years % 100 !== 11
      ? 'год'
      : years % 10 >= 2 && years % 10 <= 4 && (years % 100 < 12 || years % 100 > 14)
        ? 'года'
        : 'лет';
  if (rem === 0) return `${years} ${yearWord}`;
  return `${years} ${yearWord} ${rem} мес.`;
}

export function formatRelativeDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function formatShortDay(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric',
    month: 'short',
  }).format(date);
}

export const SPECIES_LABEL: Record<'dog' | 'cat' | 'other', string> = {
  dog: 'Собака',
  cat: 'Кошка',
  other: 'Другие',
};

export const CATEGORY_LABEL: Record<'food' | 'vet' | 'shelter' | 'pet', string> = {
  food: 'Корм и питание',
  vet: 'Лечение и вакцинация',
  shelter: 'Содержание приютов',
  pet: 'Адресная помощь питомцу',
};

export const STATUS_LABEL: Record<'looking' | 'reserved' | 'adopted', string> = {
  looking: 'Ищет дом',
  reserved: 'На знакомстве',
  adopted: 'Дома',
};
