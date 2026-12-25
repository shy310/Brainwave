import type { Locale } from '@shared/locales';
import type { Shelf } from './shelf';

export const SHELF_TEXTS: Record<Locale, Record<Shelf, string> & { again: string; last: string; /** Under the title, without an account. */ open: string }> = {
  en: { numbers: 'Numbers', nature: 'Nature and technology', world: 'People and the world', again: 'Again, or something new?', last: 'Played last', open: 'Short games. You can play them all without an account.' },
  he: { numbers: 'מספרים', nature: 'טבע וטכנולוגיה', world: 'אנשים והעולם', again: 'שוב, או משהו חדש?', last: 'האחרון ששיחקתם', open: 'משחקים קצרים. אפשר לשחק בכולם בלי חשבון.' },
  ar: { numbers: 'الأعداد', nature: 'الطبيعة والتقنية', world: 'الناس والعالم', again: 'مرة أخرى، أم شيء جديد؟', last: 'آخر لعبة لعبتها', open: 'ألعاب قصيرة. يمكنك أن تلعبها كلها بلا حساب.' },
  ru: { numbers: 'Числа', nature: 'Природа и техника', world: 'Люди и мир', again: 'Ещё раз или что-то новое?', last: 'Последняя игра', open: 'Короткие игры. Во все можно играть без аккаунта.' },
};
