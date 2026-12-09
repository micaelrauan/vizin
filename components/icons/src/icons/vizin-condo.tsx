import { createIcon } from "../create-icon"

/** Condomínio */
export const VizinCondoIcon = createIcon("VizinCondoIcon", () => (
  <>
    <rect x="4.5" y="4" width="9.5" height="16.5" rx="1.5" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: "var(--vz-line, currentColor)", strokeOpacity: "var(--vz-line-opacity, 1)" }} />
    <path d="M14 9h4.5a1 1 0 0 1 1 1v10.5H14" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: "var(--vz-line, currentColor)", strokeOpacity: "var(--vz-line-opacity, 1)" }} />
    <line x1="8" y1="8" x2="10.5" y2="8" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: "var(--vz-accent, #35A879)", strokeOpacity: "var(--vz-accent-opacity, 1)" }} />
    <line x1="8" y1="12" x2="10.5" y2="12" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: "var(--vz-accent, #35A879)", strokeOpacity: "var(--vz-accent-opacity, 1)" }} />
    <line x1="8" y1="16" x2="10.5" y2="16" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: "var(--vz-accent, #35A879)", strokeOpacity: "var(--vz-accent-opacity, 1)" }} />
  </>
))

export default VizinCondoIcon
