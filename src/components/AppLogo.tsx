import {useId} from 'react';

interface AppLogoProps {
  className?: string;
}

export function AppLogo({className = 'h-7 w-7'}: AppLogoProps) {
  const uid = useId().replace(/:/g, '');
  const bgId = `sodoBg-${uid}`;
  const fgId = `sodoFg-${uid}`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 512 512"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id={bgId} x1="48" y1="32" x2="464" y2="480" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#EF4444" />
          <stop offset="50%" stopColor="#DC2626" />
          <stop offset="100%" stopColor="#991B1B" />
        </linearGradient>
        <linearGradient id={fgId} x1="256" y1="100" x2="256" y2="416" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#FEF2F2" />
        </linearGradient>
      </defs>

      <rect width="512" height="512" rx="124" fill={`url(#${bgId})`} />

      {/* Mother head */}
      <circle cx="188" cy="138" r="42" fill={`url(#${fgId})`} />

      {/* Mother torso & protective cradling embrace */}
      <path
        d="M192 200 C150 200, 122 242, 122 296 C122 368, 178 414, 266 414 C338 414, 392 374, 404 322 C408 304, 392 296, 380 310 C356 338, 316 356, 272 350 C228 344, 214 304, 224 260 C230 228, 218 200, 192 200 Z"
        fill={`url(#${fgId})`}
      />

      {/* Child head */}
      <circle cx="310" cy="194" r="32" fill={`url(#${fgId})`} />

      {/* Child nestled body */}
      <path
        d="M308 246 C340 246, 364 268, 360 298 C356 322, 326 334, 288 328 C256 322, 244 298, 254 274 C264 252, 284 246, 308 246 Z"
        fill={`url(#${fgId})`}
      />
    </svg>
  );
}
