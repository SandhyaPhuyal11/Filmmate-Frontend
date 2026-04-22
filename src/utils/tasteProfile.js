export const MIN_TASTE_SELECTIONS = 5;

const TASTE_PROFILE_PREFIX = 'filmmate:taste-profile:v1';

const sanitizeMovie = (movie) => ({
    id: movie.id,
    title: movie.title,
    poster_path: movie.poster_path,
    backdrop_path: movie.backdrop_path || '',
    genres: Array.isArray(movie.genres) ? movie.genres.filter(Boolean) : [],
    original_language: movie.original_language || '',
    language_label: movie.language_label || '',
});

export const getTasteProfileKey = (user) => {
    const userId = user?.user_id || user?.email || 'anonymous';
    return `${TASTE_PROFILE_PREFIX}:${userId}`;
};

export const loadTasteProfile = (user) => {
    if (!user) return null;

    try {
        const raw = localStorage.getItem(getTasteProfileKey(user));
        if (!raw) return null;
        return JSON.parse(raw);
    } catch (error) {
        console.error('Failed to parse stored taste profile', error);
        return null;
    }
};

export const getStoredTasteSelections = (user) => {
    const profile = loadTasteProfile(user);
    return Array.isArray(profile?.selectedMovies) ? profile.selectedMovies : [];
};

export const hasTasteProfile = (user) => (
    user?.taste_completed || getStoredTasteSelections(user).length >= MIN_TASTE_SELECTIONS
);

export const saveTasteProfile = (user, selectedMovies) => {
    if (!user) {
        throw new Error('A logged in user is required to save a taste profile.');
    }

    const payload = {
        userId: user.user_id,
        savedAt: new Date().toISOString(),
        selectedMovies: selectedMovies.map(sanitizeMovie),
    };

    localStorage.setItem(getTasteProfileKey(user), JSON.stringify(payload));
    return payload;
};

export const clearTasteProfile = (user) => {
    if (!user) return;
    localStorage.removeItem(getTasteProfileKey(user));
};

export const getPostLoginRoute = (user) => (
    hasTasteProfile(user) ? '/feed' : '/taste'
);
