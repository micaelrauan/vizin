import { createIcon } from "../create-icon"

/** Boleto */
export const VizinBoletoIcon = createIcon("VizinBoletoIcon", () => (
  <>
    <path d="M6 3.5h12v17l-2-1.5-2 1.5-2-1.5-2 1.5-2-1.5-2 1.5v-17z" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: "var(--vz-line, currentColor)", strokeOpacity: "var(--vz-line-opacity, 1)" }} />
    <line x1="9" y1="8.5" x2="15" y2="8.5" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: "var(--vz-accent, #35A879)", strokeOpacity: "var(--vz-accent-opacity, 1)" }} />
    <line x1="9" y1="12.5" x2="13.5" y2="12.5" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: "var(--vz-accent, #35A879)", strokeOpacity: "var(--vz-accent-opacity, 1)" }} />
  </>
))

export default VizinBoletoIcon
