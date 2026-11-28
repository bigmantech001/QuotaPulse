import { Button, Column, Email, Heading, Link, Section, Text } from "@hyper-elements/react";

export default function BrandTemplateFromUnlayer() {
  return (
    <Email previewText="ws_prod_vanguard_09 is at 89.8% of its $50,000 cap after a +57.42 sigma spike on ak_live_eval_swarm_04. Cap exhausts in 17 hours." lang="en" style={{ backgroundColor: "#f7f6f0", color: "#0b0f19", fontFamily: "Inter, Arial, sans-serif" }}>
      <Section style={{ backgroundColor: "#0b0f19" }}>
        <Text style={{ fontFamily: "Archivo, Inter, Arial, sans-serif", fontSize: 18, fontWeight: 900, color: "#ffffff", padding: 20 }}>/ QUOTAPULSE FINOPS · WORKSPACE ws_prod_vanguard_09</Text>
      </Section>
      <Section style={{ backgroundColor: "#dc2626" }}>
        <Text style={{ fontFamily: "Archivo, Inter, Arial, sans-serif", fontSize: 21, fontWeight: 900, color: "#ffffff", padding: 20 }}>CAP UTILIZATION: 89.8% ($44,875 / $50,000) · CAP EXHAUSTS IN 17 HOURS</Text>
      </Section>
      <Section style={{ backgroundColor: "#ffffff", border: "2px solid #0b0f19" }}>
        <Heading level={2} style={{ fontFamily: "Archivo, Inter, Arial, sans-serif", fontSize: 22, fontWeight: 900, lineHeight: 1.1, padding: [24, 24, 0, 24] }}>REMEDIATION: ak_live_eval_swarm_04</Heading>
        <Text style={{ fontSize: 14, padding: [0, 24, 0, 24] }}>Move ak_live_eval_swarm_04 to the 50%-off Async Batch API and enforce a 120 RPM token-bucket cap, then raise the cycle cap by $11,000: even mitigated, spend lands at $60,108 (120.2% of cap).</Text>
        <Column style={{ padding: [0, 24, 24, 24] }}>
          <Button href="https://vanguard.quotapulse.example/keys/ak_live_eval_swarm_04/throttle" style={{ fontFamily: "JetBrains Mono, Courier, monospace", fontSize: 12, fontWeight: 600, letterSpacing: 1, backgroundColor: "#dc2626", padding: [13, 20, 13, 20], borderRadius: 0, textTransform: "uppercase" }}>Throttle Key eval_swarm_04</Button>
        </Column>
      </Section>
      <Text style={{ fontSize: 14, color: "#334155", padding: 16 }}>{"QuotaPulse Enterprise FinOps Governance. "}<Link href="https://quotapulse.example/alerts/policies" style={{ color: "#3730a3" }}>Configure workspace spend threshold policies</Link>.</Text>
    </Email>
  );
}
