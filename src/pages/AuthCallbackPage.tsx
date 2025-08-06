import React, { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import LoadingSpinner from '../components/LoadingSpinner';
import toast from 'react-hot-toast';

const AuthCallbackPage: React.FC = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { login } = useAuth();

    useEffect(() => {
        const handleCallback = async () => {
            const urlParams = new URLSearchParams(location.search);
            const token = urlParams.get('token');
            const error = urlParams.get('error');

            if (error) {
                let errorMessage = 'Authentication failed';

                switch (error) {
                    case 'access_denied':
                        errorMessage = 'Access was denied. Please try again.';
                        break;
                    case 'invalid_state':
                        errorMessage = 'Invalid authentication state. Please try again.';
                        break;
                    case 'missing_parameters':
                        errorMessage = 'Missing authentication parameters. Please try again.';
                        break;
                    case 'auth_failed':
                        errorMessage = 'Authentication failed. Please try again.';
                        break;
                    default:
                        errorMessage = `Authentication error: ${error}`;
                }

                toast.error(errorMessage);
                navigate('/', { replace: true });
                return;
            }

            if (token) {
                try {
                    await login(token);
                    navigate('/dashboard', { replace: true });
                } catch (error) {
                    toast.error('Failed to complete authentication');
                    navigate('/', { replace: true });
                }
            } else {
                toast.error('No authentication token received');
                navigate('/', { replace: true });
            }
        };

        handleCallback();
    }, [location, navigate, login]);

    return <LoadingSpinner />;
};

export default AuthCallbackPage;
