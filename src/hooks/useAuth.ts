import { useState, useEffect, useCallback } from 'react';
import { apiService } from '../services/api';
import type { User } from '../types';
import toast from 'react-hot-toast';

interface AuthState {
    user: User | null;
    isLoading: boolean;
    isAuthenticated: boolean;
}

export const useAuth = () => {
    const [authState, setAuthState] = useState<AuthState>({
        user: null,
        isLoading: true,
        isAuthenticated: false,
    });

    const verifyToken = useCallback(async (token?: string) => {
        const authToken = token || localStorage.getItem('auth_token');

        if (!authToken) {
            setAuthState({
                user: null,
                isLoading: false,
                isAuthenticated: false,
            });
            return;
        }

        try {
            const user = await apiService.verifyToken(authToken);
            setAuthState({
                user,
                isLoading: false,
                isAuthenticated: true,
            });
        } catch (error) {
            localStorage.removeItem('auth_token');
            setAuthState({
                user: null,
                isLoading: false,
                isAuthenticated: false,
            });
        }
    }, []);

    const login = useCallback(async (token: string) => {
        localStorage.setItem('auth_token', token);
        await verifyToken(token);
        toast.success('Successfully connected to Slack!');
    }, [verifyToken]);

    const logout = useCallback(async () => {
        try {
            await apiService.logout();
        } catch (error) {
            // Ignore errors during logout
        }

        localStorage.removeItem('auth_token');
        setAuthState({
            user: null,
            isLoading: false,
            isAuthenticated: false,
        });
        toast.success('Logged out successfully');
    }, []);

    const initiateSlackAuth = useCallback(async () => {
        try {
            const { authUrl } = await apiService.initiateSlackAuth();
            window.location.href = authUrl;
        } catch (error) {
            toast.error('Failed to initiate Slack authentication');
        }
    }, []);

    useEffect(() => {
        verifyToken();
    }, [verifyToken]);

    return {
        ...authState,
        login,
        logout,
        initiateSlackAuth,
        refresh: verifyToken,
    };
};
