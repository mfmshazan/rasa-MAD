import reducer, {
  addFavourite,
  removeFavourite,
  removePhoto,
  setNote,
  setPhoto,
  toggleFavourite,
} from '../favouritesSlice';

const meal = { id: '52772', name: 'Teriyaki Chicken', thumbnail: 'https://img/teriyaki.jpg' };

describe('favouritesSlice', () => {
  it('adds a favourite', () => {
    const state = reducer(undefined, addFavourite(meal));
    expect(state.items[meal.id]).toBeDefined();
    expect(state.items[meal.id].name).toBe('Teriyaki Chicken');
  });

  it('does not duplicate an existing favourite', () => {
    const first = reducer(undefined, addFavourite(meal));
    const second = reducer(first, addFavourite(meal));
    expect(Object.keys(second.items)).toHaveLength(1);
  });

  it('toggles a favourite off and on', () => {
    const added = reducer(undefined, toggleFavourite(meal));
    expect(added.items[meal.id]).toBeDefined();
    const removed = reducer(added, toggleFavourite(meal));
    expect(removed.items[meal.id]).toBeUndefined();
  });

  it('removes a favourite', () => {
    const added = reducer(undefined, addFavourite(meal));
    const removed = reducer(added, removeFavourite(meal.id));
    expect(removed.items[meal.id]).toBeUndefined();
  });

  it('attaches and clears a note and photo on a favourite (twist data)', () => {
    let state = reducer(undefined, addFavourite(meal));
    state = reducer(state, setNote({ id: meal.id, note: 'Extra spicy' }));
    state = reducer(state, setPhoto({ id: meal.id, photoUri: 'file:///photo.jpg' }));
    expect(state.items[meal.id].note).toBe('Extra spicy');
    expect(state.items[meal.id].photoUri).toBe('file:///photo.jpg');

    state = reducer(state, removePhoto(meal.id));
    expect(state.items[meal.id].photoUri).toBeUndefined();
    expect(state.items[meal.id].note).toBe('Extra spicy');
  });

  it('ignores note/photo updates for a meal that is not a favourite', () => {
    const state = reducer(undefined, setNote({ id: 'missing', note: 'nope' }));
    expect(state.items.missing).toBeUndefined();
  });
});
