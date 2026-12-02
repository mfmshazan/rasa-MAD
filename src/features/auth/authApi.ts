import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  image: string;
}

export interface RegisterRequest {
  firstName: string;
  username: string;
  email: string;
  password: string;
}

export interface RegisterResponse {
  id: number;
  username: string;
}

/**
 * Auth API against DummyJSON. Login returns a real token; registration is simulated
 * (POST /users/add just echoes a new id), after which the UI redirects to login.
 */
export const authApi = createApi({
  reducerPath: 'authApi',
  baseQuery: fetchBaseQuery({ baseUrl: 'https://dummyjson.com/' }),
  endpoints: (builder) => ({
    login: builder.mutation<LoginResponse, LoginRequest>({
      query: (credentials) => ({
        url: 'auth/login',
        method: 'POST',
        body: { ...credentials, expiresInMins: 60 },
      }),
    }),
    register: builder.mutation<RegisterResponse, RegisterRequest>({
      query: (body) => ({
        url: 'users/add',
        method: 'POST',
        body,
      }),
    }),
    // Used on cold start to restore the signed-in user from a stored token.
    getMe: builder.query<LoginResponse, string>({
      query: (token) => ({
        url: 'auth/me',
        headers: { Authorization: `Bearer ${token}` },
      }),
    }),
  }),
});

export const { useLoginMutation, useRegisterMutation } = authApi;
