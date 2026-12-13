import reducer, {
  addFavourite,
  removeFavourite,
  toggleFavourite,
  setNote,
  setPhoto,
  removePhoto,
  FavouritesState,
} from '@/features/favourites/favouritesSlice';

const MEAL = { id: 'meal-1', name: 'Butter Chicken', thumbnail: 'https://example.com/img.jpg' };

const emptyState: FavouritesState = { items: {}, status: 'idle' };

// ─── addFavourite ─────────────────────────────────────────────────────────────

describe('addFavourite', () => {
  it('adds a new meal to items', () => {
    const state = reducer(emptyState, addFavourite(MEAL));
    expect(state.items['meal-1']).toMatchObject({
      id: 'meal-1',
      name: 'Butter Chicken',
      thumbnail: MEAL.thumbnail,
    });
  });

  it('does not duplicate an already-favourite meal', () => {
    const after1 = reducer(emptyState, addFavourite(MEAL));
    const after2 = reducer(after1, addFavourite(MEAL));
    expect(Object.keys(after2.items)).toHaveLength(1);
  });
});

// ─── removeFavourite ──────────────────────────────────────────────────────────

describe('removeFavourite', () => {
  it('removes an existing favourite', () => {
    const withMeal = reducer(emptyState, addFavourite(MEAL));
    const after = reducer(withMeal, removeFavourite('meal-1'));
    expect(after.items['meal-1']).toBeUndefined();
  });

  it('is a no-op for an id that does not exist', () => {
    const state = reducer(emptyState, removeFavourite('ghost'));
    expect(state).toEqual(emptyState);
  });
});

// ─── toggleFavourite ──────────────────────────────────────────────────────────

describe('toggleFavourite', () => {
  it('adds the meal when it is not yet a favourite', () => {
    const state = reducer(emptyState, toggleFavourite(MEAL));
    expect(state.items['meal-1']).toBeDefined();
  });

  it('removes the meal when it is already a favourite', () => {
    const withMeal = reducer(emptyState, addFavourite(MEAL));
    const after = reducer(withMeal, toggleFavourite(MEAL));
    expect(after.items['meal-1']).toBeUndefined();
  });
});

// ─── setNote ──────────────────────────────────────────────────────────────────

describe('setNote', () => {
  it('attaches a note to a favourited meal', () => {
    const withMeal = reducer(emptyState, addFavourite(MEAL));
    const after = reducer(withMeal, setNote({ id: 'meal-1', note: 'Add extra chilli' }));
    expect(after.items['meal-1'].note).toBe('Add extra chilli');
  });

  it('is a no-op when the meal is not in favourites', () => {
    const state = reducer(emptyState, setNote({ id: 'ghost', note: 'hello' }));
    expect(state.items['ghost']).toBeUndefined();
  });
});

// ─── setPhoto / removePhoto ───────────────────────────────────────────────────

describe('setPhoto and removePhoto', () => {
  it('attaches a photo URI to a favourited meal', () => {
    const withMeal = reducer(emptyState, addFavourite(MEAL));
    const after = reducer(
      withMeal,
      setPhoto({ id: 'meal-1', photoUri: 'file://photo.jpg', photoPath: 'uploads/photo.jpg' }),
    );
    expect(after.items['meal-1'].photoUri).toBe('file://photo.jpg');
    expect(after.items['meal-1'].photoPath).toBe('uploads/photo.jpg');
  });

  it('removes the photo and path from a favourited meal', () => {
    const withMeal = reducer(emptyState, addFavourite(MEAL));
    const withPhoto = reducer(
      withMeal,
      setPhoto({ id: 'meal-1', photoUri: 'file://photo.jpg', photoPath: 'uploads/photo.jpg' }),
    );
    const after = reducer(withPhoto, removePhoto('meal-1'));
    expect(after.items['meal-1'].photoUri).toBeUndefined();
    expect(after.items['meal-1'].photoPath).toBeUndefined();
  });
});
