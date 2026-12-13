import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface AuthUser {
  id: string;
  email: string;
  firstName: string;
  avatarUrl?: string;
}

export interface AuthState {
  user: AuthUser | null;
  token: string | null;
  /** True until we have checked for an existing Supabase session on launch. */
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
    updateUser: (state, action: PayloadAction<Partial<AuthUser>>) => {
      if (state.user) {
        state.user = { ...state.user, ...action.payload };
      }
    },
  },
});

export const { setCredentials, clearCredentials, bootstrapFinished, updateUser } =
  authSlice.actions;
export default authSlice.reducer;
