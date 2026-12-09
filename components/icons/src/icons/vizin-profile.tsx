import { createIcon } from "../create-icon"

/** Perfil */
export const VizinProfileIcon = createIcon("VizinProfileIcon", () => (
  <>
    <circle cx="12" cy="8" r="3.8" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: "var(--vz-line, currentColor)", strokeOpacity: "var(--vz-line-opacity, 1)" }} />
    <path d="M4.8 20a7.2 7.2 0 0 1 14.4 0" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: "var(--vz-line, currentColor)", strokeOpacity: "var(--vz-line-opacity, 1)" }} />
    <path d="M9.8 15.5L12 18l2.2-2.5" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: "var(--vz-accent, #35A879)", strokeOpacity: "var(--vz-accent-opacity, 1)" }} />
  </>
))

export default VizinProfileIcon
