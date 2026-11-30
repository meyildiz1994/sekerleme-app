/**
 * Akşam rutini adımları. Sıra önerilir ama zorunlu değil; aileler kendine göre atlayabilir.
 * Güvenli uyku hatırlatması rutinin son satırında sabit durur.
 */
export type RoutineStep = { id: string; title: string };

export const ROUTINE_STEPS: RoutineStep[] = [
  { id: 'banyo', title: 'Ilık banyo ya da silme' },
  { id: 'pijama', title: 'Pijama ve temiz bez' },
  { id: 'beslenme', title: 'Son beslenme' },
  { id: 'isik', title: 'Işıklar loş, ortam sakin' },
  { id: 'ninni', title: 'Kitap ya da ninni' },
  { id: 'ses', title: 'Beyaz gürültü (isteğe bağlı)' },
];
