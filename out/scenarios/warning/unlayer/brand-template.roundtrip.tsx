import { Button, Column, Email, Heading, Link, Section, Text } from "@hyper-elements/react";

export default function BrandTemplateFromUnlayer() {
  return (
    <Email previewText="ws_prod_ferrow_02 is at 72.2% of its $30,000 cap and on pace for 110.2%. ak_live_embed_backfill_03 is the main driver." lang="en" style={{ backgroundColor: "#f7f6f0", color: "#0b0f19", fontFamily: "Inter, Arial, sans-serif" }}>
      <Section style={{ backgroundColor: "#0b0f19" }}>
        <Text style={{ fontFamily: "Archivo, Inter, Arial, sans-serif", fontSize: 18, fontWeight: 900, color: "#ffffff", padding: 20 }}>/ QUOTAPULSE FINOPS · WORKSPACE ws_prod_ferrow_02</Text>
      </Section>
      <Section style={{ backgroundColor: "#b45309" }}>
        <Text style={{ fontFamily: "Archivo, Inter, Arial, sans-serif", fontSize: 21, fontWeight: 900, color: "#ffffff", padding: 20 }}>CAP UTILIZATION: 72.2% ($21,665 / $30,000) · CAP EXHAUSTS IN 5.9 DAYS</Text>
      </Section>
      <Section style={{ backgroundColor: "#ffffff", border: "2px solid #0b0f19" }}>
        <Heading level={2} style={{ fontFamily: "Archivo, Inter, Arial, sans-serif", fontSize: 22, fontWeight: 900, lineHeight: 1.1, padding: [24, 24, 0, 24] }}>REMEDIATION: ak_live_embed_backfill_03</Heading>
        <Text style={{ fontSize: 14, padding: [0, 24, 0, 24] }}>Move ak_live_embed_backfill_03 to the 50%-off Async Batch API and enforce a 300 RPM token-bucket cap: projected spend drops to $27,834 (92.8% of cap), back under the cap.</Text>
        <Column style={{ padding: [0, 24, 24, 24] }}>
          <Button href="https://ferrow.quotapulse.example/keys/ak_live_embed_backfill_03/policy" style={{ fontFamily: "JetBrains Mono, Courier, monospace", fontSize: 12, fontWeight: 600, letterSpacing: 1, backgroundColor: "#dc2626", padding: [13, 20, 13, 20], borderRadius: 0, textTransform: "uppercase" }}>Apply Batch + 300 RPM Policy</Button>
        </Column>
      </Section>
      <Text style={{ fontSize: 14, color: "#334155", padding: 16 }}>{"QuotaPulse Enterprise FinOps Governance. "}<Link href="https://quotapulse.example/alerts/policies" style={{ color: "#3730a3" }}>Configure workspace spend threshold policies</Link>.</Text>
    </Email>
  );
}
