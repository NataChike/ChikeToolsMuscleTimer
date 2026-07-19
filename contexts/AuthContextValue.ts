import {
    createContext,
} from 'react'

import type {
    AuthResponse,
    AuthTokenResponsePassword,
    AuthError,
    // Session,
    User,
} from '@supabase/supabase-js'

export type UserProfile = {
    id: string
    username: string
}

export type AuthContextType = {
    user: User | null
    profile: UserProfile | null

    login: (
        email: string,
        password: string
    ) => Promise<AuthTokenResponsePassword>

    signUp: (
        username: string,
        email: string,
        password: string
    ) => Promise<AuthResponse>

    logout: () => Promise<{
        error: AuthError | null
    }>

    forgotPassword: (
        email: string
    ) => Promise<{
        error: AuthError | null
    }>

    resetPassword: (
        password: string
    ) => Promise<{
        error: AuthError | null
    }>
}

export const AuthContext =
    createContext<AuthContextType | null>(null)
