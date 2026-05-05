import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface BackButtonProps {
  label?: string;
  className?: string;
}

export function BackButton({ label = 'Retour', className }: BackButtonProps) {
  const navigate = useNavigate();

  return (
    <Button type="button" variant="outline" className={className} onClick={() => navigate(-1)}>
      <ArrowLeft className="mr-2 h-4 w-4" />
      {label}
    </Button>
  );
}
