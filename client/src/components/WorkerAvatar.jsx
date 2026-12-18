import React from 'react';

const AVATAR_COLORS = [
  'bg-[#E75480] text-white shadow-sm ring-2 ring-[#F8D7E3]',
  'bg-[#F8D7E3] text-[#242126] shadow-sm ring-2 ring-[#E75480]/30',
  'bg-[#242126] text-white shadow-sm ring-2 ring-[#F8D7E3]',
];

function getColorClass(seedStr = '') {
  let hash = 0;
  for (let i = 0; i < seedStr.length; i++) {
    hash = seedStr.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % AVATAR_COLORS.length;
  return AVATAR_COLORS[index];
}

export function getWorkerInitial(worker = {}) {
  const name =
    worker.first_name ||
    worker.firstName ||
    worker.salon_name ||
    worker.salonName ||
    worker.name ||
    'P';
  return name.trim().charAt(0).toUpperCase();
}

export function getWorkerInitials(worker = {}) {
  const first = worker.first_name || worker.firstName || worker.salon_name || worker.salonName || worker.name || '';
  const last = worker.last_name || worker.lastName || '';
  if (first && last) {
    return `${first.trim().charAt(0)}${last.trim().charAt(0)}`.toUpperCase();
  }
  return getWorkerInitial(worker);
}

export default function WorkerAvatar({
  worker = {},
  firstName,
  lastName,
  salonName,
  name,
  size = 'md',
  className = '',
  useInitials = false,
}) {
  const mergedWorker = {
    first_name: firstName || worker.first_name || worker.firstName,
    last_name: lastName || worker.last_name || worker.lastName,
    salon_name: salonName || worker.salon_name || worker.salonName,
    name: name || worker.name,
  };

  const letter = useInitials ? getWorkerInitials(mergedWorker) : getWorkerInitial(mergedWorker);
  const seedKey = mergedWorker.first_name || mergedWorker.salon_name || mergedWorker.name || 'worker';
  const colorClass = getColorClass(seedKey);

  const sizeClasses = {
    sm: 'h-8 w-8 text-xs font-semibold',
    md: 'h-10 w-10 text-sm font-semibold',
    lg: 'h-12 w-12 text-base font-bold',
    xl: 'h-16 w-16 text-xl font-bold',
    '2xl': 'h-20 w-20 text-2xl font-bold',
    '3xl': 'h-24 w-24 text-3xl font-bold',
  };

  const selectedSize = sizeClasses[size] || sizeClasses.md;

  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-full select-none ${selectedSize} ${colorClass} ${className}`}
      aria-label={`Avatar for ${mergedWorker.first_name || mergedWorker.salon_name || 'Worker'}`}
    >
      <span>{letter}</span>
    </div>
  );
}
