import { createIcon } from "../create-icon"

/** Financeiro */
export const VizinFinanceIcon = createIcon("VizinFinanceIcon", () => (
  <>
    <rect x="3.5" y="5.5" width="17" height="14" rx="2.5" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: "var(--vz-line, currentColor)", strokeOpacity: "var(--vz-line-opacity, 1)" }} />
    <path d="M3.5 9.5h17" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: "var(--vz-line, currentColor)", strokeOpacity: "var(--vz-line-opacity, 1)" }} />
    <path d="M14.5 13.5h6v3h-6a1.5 1.5 0 0 1 0-3z" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: "var(--vz-accent, #35A879)", strokeOpacity: "var(--vz-accent-opacity, 1)" }} />
  </>
))

export default VizinFinanceIcon
