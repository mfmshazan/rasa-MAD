import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface AuthUser {
  id: number;
  username: string;
  firstName: string;
  email: string;
  image: string;
}

export interface AuthState {
  user: AuthUser | null;
  token: string | null;
  /** True until we have checked secure storage for an existing session on launch. */
  isBootstrapping: boolean;
}

const initialState: AuthState = {
  user: null,
  token: null,
  isBootstrapping: true,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (
      state,
      action: PayloadAction<{ user: AuthUser; token: string }>,
    ) => {
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.isBootstrapping = false;
    },
    clearCredentials: (state) => {
      state.user = null;
      state.token = null;
      state.isBootstrapping = false;
    },
    bootstrapFinished: (state) => {
      state.isBootstrapping = false;
    },
  },
});

export const { setCredentials, clearCredentials, bootstrapFinished } =
  authSlice.actions;
export default authSlice.reducer;
