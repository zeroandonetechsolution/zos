import {
  Cpu,
  BrainCircuit,
  Box,
  Cog,
  TrendingUp,
  Compass,
} from 'lucide-react';

export function TechEcosystemIcon({
  iconKey,
  className = 'h-7 w-7 text-gold',
}: {
  iconKey?: string | null;
  className?: string;
}) {
  switch (iconKey) {
    case 'brain':
      return <BrainCircuit className={className} strokeWidth={1.35} />;
    case 'cube':
      return <Box className={className} strokeWidth={1.35} />;
    case 'cog':
      return <Cog className={className} strokeWidth={1.35} />;
    case 'chart':
      return <TrendingUp className={className} strokeWidth={1.35} />;
    case 'compass':
      return <Compass className={className} strokeWidth={1.35} />;
    case 'cpu':
    default:
      return <Cpu className={className} strokeWidth={1.35} />;
  }
}
