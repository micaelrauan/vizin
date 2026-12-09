import { createIcon } from "../create-icon"

/** Ocorrências */
export const VizinOccurrencesIcon = createIcon("VizinOccurrencesIcon", () => (
  <>
    <path d="M10.7 4.4L3.8 16.8A1.5 1.5 0 0 0 5.1 19h13.8a1.5 1.5 0 0 0 1.3-2.2L13.3 4.4a1.5 1.5 0 0 0-2.6 0z" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: "var(--vz-line, currentColor)", strokeOpacity: "var(--vz-line-opacity, 1)" }} />
    <line x1="12" y1="9.5" x2="12" y2="13.5" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: "var(--vz-accent, #35A879)", strokeOpacity: "var(--vz-accent-opacity, 1)" }} />
    <circle cx="12" cy="16.3" r="0.9" stroke="none" style={{ fill: "var(--vz-accent, #35A879)", fillOpacity: "var(--vz-accent-opacity, 1)" }} />
  </>
))

export default VizinOccurrencesIcon
