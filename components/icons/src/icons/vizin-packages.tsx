import { createIcon } from "../create-icon"

/** Encomendas */
export const VizinPackagesIcon = createIcon("VizinPackagesIcon", () => (
  <>
    <path d="M12 3.2L4.2 7.5v9L12 20.8l7.8-4.3v-9L12 3.2z" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: "var(--vz-line, currentColor)", strokeOpacity: "var(--vz-line-opacity, 1)" }} />
    <path d="M4.2 7.5L12 11.8l7.8-4.3" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: "var(--vz-line, currentColor)", strokeOpacity: "var(--vz-line-opacity, 1)" }} />
    <line x1="12" y1="11.8" x2="12" y2="20.8" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: "var(--vz-line, currentColor)", strokeOpacity: "var(--vz-line-opacity, 1)" }} />
    <path d="M8 5.4l7.8 4.3" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: "var(--vz-accent, #35A879)", strokeOpacity: "var(--vz-accent-opacity, 1)" }} />
  </>
))

export default VizinPackagesIcon
