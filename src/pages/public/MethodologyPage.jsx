import React from 'react'
import { Shield, Lock, Globe, CheckCircle, AlertTriangle, Info } from 'lucide-react'

function Section({ title, children }) {
  return (
    <section className="mb-12">
      <h2 className="text-lg font-light text-primary mb-4 pb-2 border-b border-void">{title}</h2>
      {children}
    </section>
  )
}

function DataRow({ label, value, sub }) {
  return (
    <div className="flex items-start justify-between py-2.5 border-b border-void/40 last:border-0 gap-4">
      <span className="text-xs text-muted w-40 flex-shrink-0">{label}</span>
      <div className="flex-1 text-right">
        <div className="text-xs text-primary">{value}</div>
        {sub && <div className="text-[10px] text-muted mt-0.5">{sub}</div>}
      </div>

      <Section title="Methodology Changes">
        <div className="card overflow-hidden">
          <table className="w-full">
            <tbody>
              {[
                ['history restated', 'Nov 2026', '10,126 runs recorded by tls-pqc-v2 with a score of 0 but no TLS connection (no TLS version captured) were reclassified as unreachable under v3 rules. No real measurement had scored 0. The original value is kept in each run record. Trends became chain-linked (see How Trends Are Calculated).'],
                ['tls-pqc-v3', 'Nov 2026', 'Added the www. fallback and the unreachable status. Before v3, a domain whose bare host did not answer on port 443 was recorded with a score of 0 (Legacy) without being measured; around 5% of tracked domains were affected at the time of the change. Those historical runs are kept as recorded and are identifiable by their version.'],
                ['tls-pqc-v2', 'Mar 2026', 'Previous version. Same scoring weights; only the bare domain was scanned.'],
              ].map(([v, date, text]) => (
                <tr key={v} className="table-row align-top">
                  <td className="table-cell text-xs font-mono text-primary whitespace-nowrap">{v}</td>
                  <td className="table-cell text-xs text-muted whitespace-nowrap">{date}</td>
                  <td className="table-cell text-xs text-secondary">{text}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
    </div>
  )
}

export default function MethodologyPage() {
  return (
    <div className="max-w-3xl mx-auto px-6 py-16">
      <div className="mb-12">
        <p className="section-title mb-3">Documentation</p>
        <h1 className="page-title mb-4">Testing Methodology</h1>
        <p className="text-sm text-secondary leading-relaxed max-w-2xl">
          This page documents how PQC Readiness Tracker scans domains, what data is collected,
          how the readiness score is calculated, and what the results mean.
        </p>
      </div>

      <Section title="What We Test">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          {[
            {
              icon: <Lock size={16} />,
              title: 'TLS Configuration',
              items: ['TLS protocol version (1.0 → 1.3)', 'Cipher suite negotiated', 'Key exchange algorithm & group', 'Forward secrecy (ephemeral keys)', 'PQC hybrid key exchange (ML-KEM)'],
            },
            {
              icon: <Shield size={16} />,
              title: 'Certificate',
              items: ['Public key algorithm (RSA / ECDSA / etc.)', 'Key size (bits)', 'Signature algorithm', 'Days until expiry', 'Subject CN & issuer organisation'],
            },
            {
              icon: <Globe size={16} />,
              title: 'DNS / DANE',
              items: ['TLSA record presence (DANE)', 'DNS-based certificate pinning'],
            },
            {
              icon: <Shield size={16} />,
              title: 'PQC Readiness',
              items: ['ML-KEM (Kyber) key exchange active', 'Hybrid PQC+classical schemes', 'Quantum-vulnerable algorithm identification'],
            },
          ].map((block, i) => (
            <div key={i} className="card p-4">
              <div className="flex items-center gap-2 text-accent mb-3">{block.icon}<span className="text-xs font-medium text-primary">{block.title}</span></div>
              <ul className="space-y-1">
                {block.items.map((item, j) => (
                  <li key={j} className="flex items-start gap-2 text-xs text-secondary">
                    <span className="text-accent/40 mt-0.5 flex-shrink-0">—</span>{item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Scoring System">
        <p className="text-xs text-secondary mb-5 leading-relaxed">
          Each scan produces a composite score on a 0–100 scale (the highest attainable score is 97).
          Key exchange carries most of the weight because it is the only component that protects
          traffic captured today against future quantum decryption (harvest-now, decrypt-later).
        </p>

        <div className="card overflow-hidden mb-6">
          <table className="w-full">
            <thead>
              <tr className="border-b border-void">
                <th className="table-header text-left">Category</th>
                <th className="table-header text-right">Max Points</th>
                <th className="table-header text-left hidden md:table-cell">How points are awarded</th>
              </tr>
            </thead>
            <tbody>
              {[
                ['Key Exchange', '60', 'Hybrid post-quantum (ML-KEM, e.g. X25519MLKEM768): 60 · classical TLS 1.3 group: 15 · classical ECDHE: 10 · DHE: 8'],
                ['TLS Version', '20', 'TLS 1.3: 20 · TLS 1.2: 5 · older: 0 — TLS 1.3 is a prerequisite for PQC key exchange'],
                ['Certificate', '12', 'ECDSA: 12 · RSA ≥ 4096: 8 · RSA ≥ 2048: 5 — classical certificates are expected during the transition'],
                ['DANE / TLSA', '5', 'TLSA record published (DNS-based certificate pinning) as defence-in-depth'],
              ].map(([cat, pts, rationale]) => (
                <tr key={cat} className="table-row">
                  <td className="table-cell text-xs text-primary">{cat}</td>
                  <td className="table-cell text-xs text-right font-mono">{pts}</td>
                  <td className="table-cell hidden md:table-cell text-xs text-secondary">{rationale}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="grid grid-cols-3 gap-3">
          {[
            { range: '0 – 39', label: 'Legacy', color: 'text-critical', desc: 'Classical RSA/ECC cryptography. No post-quantum key exchange. Vulnerable to harvest-now-decrypt-later attacks.' },
            { range: '40 – 79', label: 'Transitioning', color: 'text-warn', desc: 'Good TLS hygiene but no PQC key exchange yet. Migration underway or planned.' },
            { range: '80 – 100', label: 'PQC-Active', color: 'text-signal', desc: 'Post-quantum hybrid key exchange active (e.g. X25519MLKEM768). Resistant to quantum-enabled decryption of intercepted traffic.' },
          ].map(s => (
            <div key={s.label} className="card p-4">
              <div className={`text-lg font-light ${s.color} mb-1`}>{s.range}</div>
              <div className={`text-xs font-medium ${s.color} mb-2`}>{s.label}</div>
              <p className="text-[11px] text-muted leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section title="How Trends Are Calculated">
        <p className="text-xs text-secondary mb-3 leading-relaxed">
          The set of tracked organisations changes over time: index constituents are refreshed,
          companies that leave an index move to "Other", and new indices or approved submissions are
          added. A plain daily average would jump whenever that set changes, even if no organisation
          changed its configuration.
        </p>
        <p className="text-xs text-secondary mb-3 leading-relaxed">
          The trend chart is therefore <span className="text-primary">chain-linked</span>, as stock
          indices are: each day's change is the average change of the organisations scanned on both
          that day and the previous scan day, and those changes are accumulated from the first day.
          Organisations joining or leaving move the line only once they have two consecutive
          measurements, and only by how much they actually changed.
        </p>
        <p className="text-xs text-secondary leading-relaxed">
          The plain average for each point is shown in the chart tooltip. Headline figures (average
          score, tier shares) describe the current dataset as it is today. Day-over-day deltas by
          country and sector are also like-for-like.
        </p>
      </Section>

      <Section title="Which Host We Scan">
        <p className="text-xs text-secondary mb-4 leading-relaxed">
          Each organisation is tracked by one domain. Many organisations only serve HTTPS on the
          <span className="text-primary"> www.</span> host, so the scanner picks the host that actually answers:
        </p>
        <ol className="space-y-2 mb-5">
          {[
            ['1', 'The listed domain on port 443 (e.g. example.com).'],
            ['2', 'If it does not accept a TLS connection: www.<domain> on port 443 (e.g. www.example.com).'],
            ['3', 'If neither answers: one more attempt on the listed domain, to absorb a transient failure.'],
          ].map(([n, t]) => (
            <li key={n} className="flex items-start gap-3 text-xs text-secondary">
              <span className="font-mono text-accent/70 flex-shrink-0">{n}.</span>{t}
            </li>
          ))}
        </ol>
        <div className="card p-4">
          <div className="text-xs font-medium text-primary mb-1">Unreachable</div>
          <p className="text-[11px] text-muted leading-relaxed">
            If no host answers, the scan is recorded as <span className="text-primary">unreachable</span>. It gets
            no score and is excluded from every readiness figure (averages, tiers, trends, rankings) until the
            host answers again. The Observatory shows how many domains are currently excluded. An unreachable
            site is not evidence of weak cryptography, so it is not penalised.
          </p>
        </div>
      </Section>

      <Section title="Technical Stack">
        <div className="card p-5">
          {[
            ['Scanner', 'openssl s_client (OpenSSL 3.5.0)', 'Built with ML-KEM and hybrid PQC support'],
            ['PQC Detection', 'ML-KEM-768 (FIPS 203)', 'NIST-standardised post-quantum KEM, client-side advertisement'],
            ['Scan Method', 'External passive TLS handshake', 'Port 443 on the listed domain, or its www. host. No exploitation. No data injection.'],
            ['Scan Frequency', 'Daily (automated scheduler)', 'Runs at configurable UTC time per domain'],
            ['Data Retention', 'Full run history retained', 'Enables longitudinal trend analysis'],
            ['Score Version', 'tls-pqc-v3', 'Recorded on every scan so results can be compared across methodology changes'],
          ].map(([label, value, sub]) => (
            <DataRow key={label} label={label} value={value} sub={sub} />
          ))}
        </div>
      </Section>

      <Section title="Limitations">
        <div className="space-y-3">
          {[
            { level: 'info', text: 'We test port 443 only. Other TLS-protected ports (465, 8443, etc.) are not currently scanned.' },
            { level: 'info', text: 'PQC detection depends on TLS negotiation — a server must actively support and advertise ML-KEM for it to be detected.' },
            { level: 'warn', text: 'A high score does not mean a domain is fully quantum-secure. Internal systems, non-TLS protocols, and upstream dependencies are not evaluated.' },
            { level: 'info', text: 'Scores reflect the state at scan time. Infrastructure can change between scans.' },
            { level: 'info', text: 'One host is scanned per organisation. Other subdomains (login, API, mail) may be configured differently.' },
            { level: 'info', text: 'A site that is down on scan day is excluded from that day\'s figures rather than scored.' },
          ].map((item, i) => {
            const Icon = item.level === 'warn' ? AlertTriangle : Info
            const color = item.level === 'warn' ? 'text-warn' : 'text-accent/70'
            return (
              <div key={i} className="flex items-start gap-3">
                <Icon size={13} className={`flex-shrink-0 mt-0.5 ${color}`} />
                <p className={`text-xs leading-relaxed ${color}`}>{item.text}</p>
              </div>
            )
          })}
        </div>
      </Section>
    </div>
  )
}
