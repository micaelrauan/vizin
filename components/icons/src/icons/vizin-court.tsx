import { createIcon } from "../create-icon"

/** Quadra */
export const VizinCourtIcon = createIcon("VizinCourtIcon", () => (
  <>
    <rect x="3.5" y="5.5" width="17" height="13" rx="2" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: "var(--vz-line, currentColor)", strokeOpacity: "var(--vz-line-opacity, 1)" }} />
    <line x1="12" y1="5.5" x2="12" y2="18.5" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: "var(--vz-line, currentColor)", strokeOpacity: "var(--vz-line-opacity, 1)" }} />
    <circle cx="12" cy="12" r="2.8" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: "var(--vz-accent, #35A879)", strokeOpacity: "var(--vz-accent-opacity, 1)" }} />
  </>
))

export default VizinCourtIcon
