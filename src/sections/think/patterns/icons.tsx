import type { ReactNode } from "react";

/** The small drawings that stand in the running text, 84 by 48, by the id of their pattern. */
export const icons: Record<string, ReactNode> = {
  repository: (
    <>
      <path d="M27 8H61V40H27ZM27 18.700H61M27 29.400H61" />
      <path d="M41 13.500H47M41 35H47" />
      <g className="m">
        <path className="fill" d="M23 21H57V32H23ZM37 26.500H43" />
      </g>
    </>
  ),
  strategy: (
    <g className="m">
      <circle cx="42" cy="17" r="7.500" />
      {[-38, 0, 38].map((a) => (
        <g key={a} transform={`rotate(${a} 42 17)`}>
          <circle className="fill" cx="42" cy="26" r="3.500" />
          <path d={a === 0 ? "M42 29.500V43M42 42H46M42 38H45" : a < 0 ? "M42 29.500V43M42 42H46" : "M42 29.500V43M42 41H38.500M42 37H38.500"} />
        </g>
      ))}
    </g>
  ),
  factory: (
    <>
      <path d="M14 39H70M22 39V10H50V39" />
      <g className="m">
        <path className="fill" d="M36 6V22M28 22H44V27H28Z" />
      </g>
      <path d="M56 34H68V39H56Z" />
    </>
  ),
  observer: (
    <>
      <g className="m">
        <path d="M31 11C38 11 40 17 40.500 23C41 29 43 31 45 34H17C19 31 21 29 21.500 23C22 17 24 11 31 11ZM31 7V11M29 38.500A2.500 2.500 0 0 0 33.500 38.500" />
      </g>
      <path d="M50 17Q54 23 50 29M57 13Q63.500 23 57 33M64 9Q73 23 64 37" />
    </>
  ),
  adapter: (
    <>
      <g className="m">
        <path d="M8 24H16M16 15H26V33H16ZM26 20H32M26 28H32" />
      </g>
      <path d="M36 13H50V35H36ZM50 18H55M50 24H55M50 30H55" />
      <path d="M59 14H69V34H59ZM69 24H76" />
    </>
  ),
  decorator: (
    <>
      <path d="M42 21C45 22 46 24 46 26H38C38 24 39 22 42 21ZM38.500 26H45.500L46.500 35H37.500Z" />
      <g className="m">
        <path d="M42 8V11M42 11C50 13 53 17 53.500 21H30.500C31 17 34 13 42 11ZM31.500 21H52.500L56 41H28Z" />
      </g>
    </>
  ),
  singleton: (
    <>
      <path d="M28 41H56M42 28V41M27 22H57C56 26 50 28 42 28S28 26 27 22Z" />
      <g className="m">
        <path d="M42 22V16C41 7 32 7 31.500 17M42 16C43 7 52 7 52.500 17" />
      </g>
    </>
  ),
  breaker: (
    <>
      <path d="M8 32H26M58 32H76M58 32V26" />
      <circle cx="28" cy="32" r="2.500" />
      <g className="m">
        <path d="M30 31L55 17" />
      </g>
      <path d="M22 40H62" />
    </>
  ),
};
