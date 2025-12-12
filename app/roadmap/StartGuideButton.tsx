'use client';

interface StartGuideButtonProps {
  className?: string;
  label?: string;
}

export default function StartGuideButton({ className = '', label = 'Talk to a habitat guide' }: StartGuideButtonProps) {
  const handleClick = () => {
    window.dispatchEvent(new CustomEvent('open-start-modal'));
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className={className}
    >
      {label}
    </button>
  );
}
