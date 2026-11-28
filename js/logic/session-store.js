const STORAGE_KEY = 'unit2-trener-sessions';

/** Wczytuje zapisane sesje (od najstarszej). storage to np. window.localStorage. */
export function loadSessions(storage) {
  return JSON.parse(storage.getItem(STORAGE_KEY) ?? '[]');
}

/** Zapisuje sesję; jeśli sesja o tym id już istnieje, zostaje zastąpiona. */
export function saveSession(storage, session) {
  const others = loadSessions(storage).filter((saved) => saved.id !== session.id);
  storage.setItem(STORAGE_KEY, JSON.stringify([...others, session]));
}
