import { createIcon } from "../create-icon"

/** Visitantes */
export const VizinVisitorsIcon = createIcon("VizinVisitorsIcon", () => (
  <>
    <circle cx="9.5" cy="8" r="3.5" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: "var(--vz-line, currentColor)", strokeOpacity: "var(--vz-line-opacity, 1)" }} />
    <path d="M3.5 19.5a6 6 0 0 1 12 0" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: "var(--vz-line, currentColor)", strokeOpacity: "var(--vz-line-opacity, 1)" }} />
    <path d="M16.5 9.5l1.5 1.5 3-3" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: "var(--vz-accent, #35A879)", strokeOpacity: "var(--vz-accent-opacity, 1)" }} />
    <path d="M17 15.5a4.5 4.5 0 0 1 3.5 4" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: "var(--vz-line, currentColor)", strokeOpacity: "var(--vz-line-opacity, 1)" }} />
  </>
))

export default VizinVisitorsIcon
