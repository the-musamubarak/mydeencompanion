import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const Index = () => {
  const navigate = useNavigate();
  
  useEffect(() => {
    // This page is now handled by App.tsx
    // Redirect to home if somehow accessed directly
  }, []);

  return null;
};

export default Index;
