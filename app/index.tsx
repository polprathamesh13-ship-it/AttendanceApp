import { useEffect } from 'react';
import { router } from 'expo-router';
import { LoadingScreen } from '../src/components/StatCard';
import { useApp } from '../src/context/AppContext';

export default function Index() {
  const { user, isLoading } = useApp();

  useEffect(() => {
    if (isLoading) return;
    if (!user) {
      router.replace('/login');
      return;
    }
    if (user.role === 'admin') {
      router.replace('/(admin)/dashboard');
    } else {
      router.replace('/(employee)/home');
    }
  }, [user, isLoading]);

  return <LoadingScreen message="ProofAttend" />;
}
