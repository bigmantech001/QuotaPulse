import { Button, Column, Email, Heading, Link, Section, Text } from "@hyper-elements/react";

export default function BrandTemplateFromUnlayer() {
  return (
    <Email previewText="ws_prod_tallis_01 is at 53.5% of its $40,000 cap on day 19, on pace for 85.8%. No anomalies." lang="en" style={{ backgroundColor: "#f7f6f0", color: "#0b0f19", fontFamily: "Inter, Arial, sans-serif" }}>
      <Section style={{ backgroundColor: "#0b0f19" }}>
        <Text style={{ fontFamily: "Archivo, Inter, Arial, sans-serif", fontSize: 18, fontWeight: 900, color: "#ffffff", padding: 20 }}>/ QUOTAPULSE FINOPS · WORKSPACE ws_prod_tallis_01</Text>
      </Section>
      <Section style={{ backgroundColor: "#047857" }}>
        <Text style={{ fontFamily: "Archivo, Inter, Arial, sans-serif", fontSize: 21, fontWeight: 900, color: "#ffffff", padding: 20 }}>CAP UTILIZATION: 53.5% ($21,395 / $40,000) · FORECAST END OF CYCLE 85.8% OF CAP</Text>
      </Section>
      <Section style={{ backgroundColor: "#ffffff", border: "2px solid #0b0f19" }}>
        <Heading level={2} style={{ fontFamily: "Archivo, Inter, Arial, sans-serif", fontSize: 22, fontWeight: 900, lineHeight: 1.1, padding: [24, 24, 0, 24] }}>OPTIONAL SAVINGS: ak_live_grading_batch_02</Heading>
        <Text style={{ fontSize: 14, padding: [0, 24, 0, 24] }}>Optional: move ak_live_grading_batch_02 (Nightly Essay Grading) to the Async Batch API to save $1,650 over the rest of the cycle.</Text>
        <Column style={{ padding: [0, 24, 24, 24] }}>
          <Button href="https://tallis.quotapulse.example/workspaces/ws_prod_tallis_01/explorer" style={{ fontFamily: "JetBrains Mono, Courier, monospace", fontSize: 12, fontWeight: 600, letterSpacing: 1, backgroundColor: "#dc2626", padding: [13, 20, 13, 20], borderRadius: 0, textTransform: "uppercase" }}>Open Cost Explorer</Button>
        </Column>
      </Section>
      <Text style={{ fontSize: 14, color: "#334155", padding: 16 }}>{"QuotaPulse Enterprise FinOps Governance. "}<Link href="https://quotapulse.example/alerts/policies" style={{ color: "#3730a3" }}>Configure workspace spend threshold policies</Link>.</Text>
    </Email>
  );
}
