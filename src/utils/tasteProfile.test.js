import { getPostLoginRoute, hasTasteProfile, MIN_TASTE_SELECTIONS } from './tasteProfile';

describe('tasteProfile utils', () => {
  describe('hasTasteProfile', () => {
    test('should return true if user has taste_completed set to true', () => {
      const user = { taste_completed: true };
      expect(hasTasteProfile(user)).toBe(true);
    });

    test('should return true if user has enough local selections', () => {
      // Mock localStorage or the internal logic of hasTasteProfile
      // since hasTasteProfile depends on getStoredTasteSelections which reads from localStorage.
      // We can mock localStorage.getItem
      const user = { user_id: 123 };
      const mockSelections = new Array(MIN_TASTE_SELECTIONS).fill({ id: 1 });
      
      Storage.prototype.getItem = jest.fn(() => JSON.stringify({ selectedMovies: mockSelections }));
      
      expect(hasTasteProfile(user)).toBe(true);
    });

    test('should return false if user has no profile and no local selections', () => {
      const user = { user_id: 123 };
      Storage.prototype.getItem = jest.fn(() => null);
      expect(hasTasteProfile(user)).toBe(false);
    });
  });

  describe('getPostLoginRoute', () => {
    test('should return /feed if user has taste profile', () => {
      const user = { taste_completed: true };
      expect(getPostLoginRoute(user)).toBe('/feed');
    });

    test('should return /taste if user has no taste profile', () => {
      const user = { taste_completed: false };
      Storage.prototype.getItem = jest.fn(() => null);
      expect(getPostLoginRoute(user)).toBe('/taste');
    });
  });
});
