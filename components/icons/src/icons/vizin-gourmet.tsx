import { createIcon } from "../create-icon"

/** Espaço gourmet */
export const VizinGourmetIcon = createIcon("VizinGourmetIcon", () => (
  <>
    <path d="M4.5 16.5h15" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: "var(--vz-line, currentColor)", strokeOpacity: "var(--vz-line-opacity, 1)" }} />
    <path d="M6 16.5a6 6 0 0 1 12 0" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: "var(--vz-line, currentColor)", strokeOpacity: "var(--vz-line-opacity, 1)" }} />
    <line x1="12" y1="7.5" x2="12" y2="10.5" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: "var(--vz-accent, #35A879)", strokeOpacity: "var(--vz-accent-opacity, 1)" }} />
    <line x1="10.5" y1="7.5" x2="13.5" y2="7.5" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: "var(--vz-accent, #35A879)", strokeOpacity: "var(--vz-accent-opacity, 1)" }} />
  </>
))

export default VizinGourmetIcon
