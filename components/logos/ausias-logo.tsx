import React from "react";

interface LogoProps extends React.SVGProps<SVGSVGElement> {
  className?: string;
}

export function LogoAusiasShort({ className = "w-6 h-auto", ...props }: LogoProps) {
  return (
    <svg
      viewBox="0 0 65 180"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      {...props}
    >
      <path
        style={{ fill: "#ffffff" }}
        d="m 61.405127,4.1373246 c 0,0 -31.555365,-3.0724184 -48.382464,-4.09519413 C 4.1579624,-0.49789516 2.5032743,4.1373246 0.74910878,14.886698 -0.06632602,19.890117 -4.1575109,108.04521 20.735667,154.11512 c 13.308961,24.63253 20.366255,22.24742 22.439869,20.9894 4.206074,-2.56103 -3.858604,5.62731 -16.129356,-19.45319 C 8.0543957,116.83085 3.2052208,68.12013 4.9565841,25.124683 5.2003739,19.14349 6.792013,6.6963095 15.124299,6.6963095 c 6.311914,0 39.620043,2.5569394 42.426427,1.5341636 2.802182,-1.0207302 7.008256,-2.0455515 3.854401,-4.0931485 z"
      />
    </svg>
  );
}

export function LogoAusiasBlanco({ className = "w-32 h-auto", ...props }: LogoProps) {
  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoAusiasShort className="h-full w-auto max-h-8 shrink-0" />
      <div className="flex flex-col text-left leading-tight">
        <span className="font-extrabold text-sm sm:text-base tracking-wider text-white uppercase font-sans">
          CIPFP Ausiàs March
        </span>
        <span className="text-[10px] sm:text-xs text-zinc-400 font-medium tracking-wide">
          Valencia
        </span>
      </div>
    </div>
  );
}

export function LogoAusiasRojo({ className = "w-32 h-auto", ...props }: LogoProps) {
  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg
        viewBox="0 0 65 180"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-auto max-h-8 shrink-0"
      >
        <path
          style={{ fill: "#dc2626" }}
          d="m 61.405127,4.1373246 c 0,0 -31.555365,-3.0724184 -48.382464,-4.09519413 C 4.1579624,-0.49789516 2.5032743,4.1373246 0.74910878,14.886698 -0.06632602,19.890117 -4.1575109,108.04521 20.735667,154.11512 c 13.308961,24.63253 20.366255,22.24742 22.439869,20.9894 4.206074,-2.56103 -3.858604,5.62731 -16.129356,-19.45319 C 8.0543957,116.83085 3.2052208,68.12013 4.9565841,25.124683 5.2003739,19.14349 6.792013,6.6963095 15.124299,6.6963095 c 6.311914,0 39.620043,2.5569394 42.426427,1.5341636 2.802182,-1.0207302 7.008256,-2.0455515 3.854401,-4.0931485 z"
        />
      </svg>
      <div className="flex flex-col text-left leading-tight">
        <span className="font-extrabold text-sm sm:text-base tracking-wider text-red-600 uppercase font-sans">
          CIPFP Ausiàs March
        </span>
        <span className="text-[10px] sm:text-xs text-zinc-500 font-medium tracking-wide">
          València
        </span>
      </div>
    </div>
  );
}
