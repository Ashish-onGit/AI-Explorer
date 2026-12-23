import { useSearchParams } from 'react-router-dom';
import { ArchitectureCanvas } from '@/components/architecture/ArchitectureCanvas';

export default function Architecture() {
  const [searchParams] = useSearchParams();
  const initialNode = searchParams.get('node');

  return <ArchitectureCanvas initialNodeId={initialNode} />;
}
