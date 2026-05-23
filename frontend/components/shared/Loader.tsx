/**
 * Author: Kinjal Chowdhury
 * Date: 14-June-2024
 */
/**
 * Loader component that displays a spinning loader icon.
 *
 * @param className - Optional class name to apply custom styling.
 * @returns The Loader component.
 */
import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';
const Loader = ({ className }: { className?: string }) => {
  // Apply custom class names along with the default ones
  const combinedClassName = cn('my-28 h-16 w-16 text-primary/60 animate-spin', className);

  return <Loader2 className={combinedClassName} />;
};

export default Loader;