'use client';

import React from 'react';

interface Props {
  label: string;
  message?: string;
  className?: string;
}

export default function ConfirmSubmitButton({ label, message = 'Are you sure?', className }: Props) {
  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    const ok = typeof window !== 'undefined' ? window.confirm(message) : true;
    if (!ok) return;
    const form = (e.currentTarget as HTMLButtonElement).closest('form');
    if (form) form.requestSubmit();
  };

  return (
    <button type="button" onClick={handleClick} className={className}>
      {label}
    </button>
  );
}
