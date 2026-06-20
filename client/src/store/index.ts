import { configureStore } from '@reduxjs/toolkit';
import { persistStore, persistReducer, FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER } from 'redux-persist';
import { combineReducers } from 'redux';

const storage = {
  getItem: (key: string) => {
    return Promise.resolve(localStorage.getItem(key));
  },
  setItem: (key: string, value: string) => {
    localStorage.setItem(key, value);
    return Promise.resolve();
  },
  removeItem: (key: string) => {
    localStorage.removeItem(key);
    return Promise.resolve();
  },
};

import authReducer from './slices/authSlice';
import bookingReducer from './slices/bookingSlice';

// Persist booking state so refresh doesn't clear seat selection
const bookingPersistConfig = {
  key: 'booking',
  storage,
  whitelist: [
    'selectedMovie', 'selectedTheatre', 'selectedDate', 'selectedFormat',
    'selectedShow', 'selectedSeats', 'pricePerSeat', 'convenienceFee',
    'ticketSubtotal', 'total',
  ],
};

const rootReducer = combineReducers({
  auth: authReducer,
  booking: persistReducer(bookingPersistConfig, bookingReducer),
});

export const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
});

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
