'use client';

import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

import { Button } from './Button';

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: { label: string; onClick: () => void; variant?: 'primary' | 'secondary' };
  className?: string;
}

export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn('flex flex-col items-center justify-center px-4 py-12 text-center', className)}
      role='status'
    >
      {icon && (
        <div className='text-muted-foreground mb-4' aria-hidden='true'>
          {icon}
        </div>
      )}
      <h3 className='text-foreground mb-1 text-lg font-medium'>{title}</h3>
      {description && <p className='text-muted-foreground mb-4 max-w-sm text-sm'>{description}</p>}
      {action && (
        <Button variant={action.variant ?? 'primary'} onClick={action.onClick}>
          {action.label}
        </Button>
      )}
    </div>
  );
}
