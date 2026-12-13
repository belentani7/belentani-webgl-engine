'use client';

import React, { Fragment, useEffect, useRef } from 'react';

import { X } from 'lucide-react';

import { cn } from '@/lib/utils';

import { Button } from './Button';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  children: ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
}

const SIZES = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl',
  full: 'max-w-4xl'
} as const;

export function Modal({ open, onClose, title, description, children, size = 'md' }: ModalProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const previousActiveElement = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (open) {
      previousActiveElement.current = document.activeElement as HTMLElement;
      document.body.style.overflow = 'hidden';
      contentRef.current?.focus();
    } else {
      document.body.style.overflow = 'unset';
      previousActiveElement.current?.focus();
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [open]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab' && contentRef.current) {
        const focusableElements = contentRef.current.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        if (e.shiftKey && document.activeElement === firstElement) {
          e.preventDefault();
          lastElement?.focus();
        } else if (!e.shiftKey && document.activeElement === lastElement) {
          e.preventDefault();
          firstElement?.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open]);

  if (!open) return null;

  return (
    <Fragment>
      <div
        ref={overlayRef}
        className='animate-in fade-in fixed inset-0 z-50 bg-black/50 backdrop-blur-sm'
        onClick={onClose}
        aria-hidden='true'
      />
      <div
        ref={contentRef}
        tabIndex={-1}
        className={cn(
          'fixed top-1/2 left-1/2 z-50 w-full translate-x-[-50%] translate-y-[-50%]',
          'bg-background border-border animate-in zoom-in-95 fade-in rounded-xl border p-6 shadow-xl',
          SIZES[size]
        )}
        role='dialog'
        aria-modal='true'
        aria-labelledby={title ? 'modal-title' : undefined}
        aria-describedby={description ? 'modal-description' : undefined}
      >
        {(title || description) && (
          <div className='mb-4 flex items-start justify-between gap-4'>
            <div>
              {title && (
                <h2 id='modal-title' className='text-foreground text-lg font-semibold'>
                  {title}
                </h2>
              )}
              {description && (
                <p id='modal-description' className='text-muted-foreground text-sm'>
                  {description}
                </p>
              )}
            </div>
            <Button variant='ghost' size='sm' onClick={onClose} aria-label='Close modal'>
              <X className='h-4 w-4' aria-hidden='true' />
            </Button>
          </div>
        )}
        <div className='max-h-[70vh] overflow-y-auto'>{children}</div>
      </div>
    </Fragment>
  );
}
