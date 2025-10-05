import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Img,
  Link,
  Preview,
  Section,
  Text,
  Hr,
} from '@react-email/components';
import * as React from 'react';

interface WelcomeEmailProps {
  metrics: {
    papers_et: number;
    institutions_et: number;
    institutions_non_et_incl_unknown: number;
    authors_et: number;
    authors_non_et_incl_unknown: number;
  };
  weekDates: {
    week_start_date: string;
    week_end_date: string;
  };
}

const numberFmt = new Intl.NumberFormat();

export const WelcomeEmail = ({ metrics, weekDates }: WelcomeEmailProps) => (
  <Html>
    <Head />
    <Preview>Welcome to ERI — Ethiopian Research Index Weekly Updates</Preview>
    <Body style={main}>
      <Container style={container}>
        {/* Header with logo */}
        <Section style={header}>
          <Heading style={heading}>
            🇪🇹 Ethiopian Research Index
          </Heading>
          <Text style={tagline}>
            Weekly updates, rankings, and stories from Ethiopian research
          </Text>
        </Section>

        {/* Welcome message */}
        <Section style={section}>
          <Heading style={h2}>✅ You're Subscribed!</Heading>
          <Text style={text}>
            Thank you for subscribing to the Ethiopian Research Index weekly newsletter. 
            You'll now receive curated updates about Ethiopian research — stories, rankings, 
            and key metrics delivered to your inbox every week.
          </Text>
        </Section>

        <Hr style={hr} />

        {/* Snapshot Section */}
        <Section style={section}>
          <Heading style={h2}>📊 This Week's Research Snapshot</Heading>
          <Text style={smallText}>
            Week of {new Date(weekDates.week_start_date).toLocaleDateString('en-US', { 
              month: 'long', 
              day: 'numeric',
              year: 'numeric'
            })} — {new Date(weekDates.week_end_date).toLocaleDateString('en-US', { 
              month: 'long', 
              day: 'numeric',
              year: 'numeric'
            })}
          </Text>

          {/* Metrics Cards Grid */}
          <table style={metricsGrid}>
            <tbody>
              <tr>
                <td style={metricCard}>
                  <div style={iconBox('#10b981')}>📚</div>
                  <div style={metricValue}>{numberFmt.format(metrics.papers_et)}</div>
                  <div style={metricLabel}>Scientific Papers</div>
                </td>
                <td style={metricCard}>
                  <div style={iconBox('#3b82f6')}>🏛️</div>
                  <div style={metricValue}>{numberFmt.format(metrics.institutions_et)}</div>
                  <div style={metricLabel}>Ethiopian Institutions</div>
                </td>
              </tr>
              <tr>
                <td style={metricCard}>
                  <div style={iconBox('#eab308')}>🌍</div>
                  <div style={metricValue}>{numberFmt.format(metrics.institutions_non_et_incl_unknown)}</div>
                  <div style={metricLabel}>Collaborating Institutions</div>
                </td>
                <td style={metricCard}>
                  <div style={iconBox('#ef4444')}>👥</div>
                  <div style={metricValue}>{numberFmt.format(metrics.authors_et)}</div>
                  <div style={metricLabel}>Ethiopian Authors</div>
                </td>
              </tr>
              <tr>
                <td style={metricCard} colSpan={2}>
                  <div style={iconBox('#64748b')}>✅</div>
                  <div style={metricValue}>{numberFmt.format(metrics.authors_non_et_incl_unknown)}</div>
                  <div style={metricLabel}>International Co-Authors</div>
                </td>
              </tr>
            </tbody>
          </table>
        </Section>

        <Hr style={hr} />

        {/* What to expect */}
        <Section style={section}>
          <Heading style={h3}>📬 What to Expect</Heading>
          <ul style={list}>
            <li style={listItem}>
              <strong>Weekly Stories:</strong> Standout research papers from various disciplines
            </li>
            <li style={listItem}>
              <strong>Rankings & Metrics:</strong> Top authors, institutions, and journals
            </li>
            <li style={listItem}>
              <strong>Collaboration Insights:</strong> International partnerships and trends
            </li>
            <li style={listItem}>
              <strong>Fresh Data:</strong> All metrics refreshed weekly
            </li>
          </ul>
        </Section>

        {/* CTA */}
        <Section style={buttonContainer}>
          <Link href="https://simple-search-system.vercel.app" style={button}>
            Explore Ethiopian Research Index
          </Link>
        </Section>

        <Hr style={hr} />

        {/* Footer */}
        <Section style={footer}>
          <Text style={footerText}>
            You're receiving this because you subscribed to ERI updates at{' '}
            <Link href="https://simple-search-system.vercel.app" style={link}>
              simple-search-system.vercel.app
            </Link>
          </Text>
          <Text style={footerText}>
            Ethiopian Research Index • Tracking scholarly output from Ethiopia since 2000
          </Text>
          <Text style={footerTextSmall}>
            © {new Date().getFullYear()} Ethiopian Research Index. All rights reserved.
          </Text>
        </Section>
      </Container>
    </Body>
  </Html>
);

export default WelcomeEmail;

// Styles
const main = {
  backgroundColor: '#f5f5f5',
  fontFamily: '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Ubuntu,sans-serif',
};

const container = {
  backgroundColor: '#ffffff',
  margin: '0 auto',
  padding: '20px 0',
  maxWidth: '600px',
  borderRadius: '8px',
};

const header = {
  padding: '32px 24px',
  textAlign: 'center' as const,
  background: 'linear-gradient(135deg, #007B3E 0%, #1E2A5E 100%)',
  borderRadius: '8px 8px 0 0',
};

const heading = {
  fontSize: '32px',
  fontWeight: '800',
  color: '#ffffff',
  margin: '0 0 8px 0',
  lineHeight: '1.2',
};

const tagline = {
  fontSize: '14px',
  color: '#e0e0e0',
  margin: '0',
};

const section = {
  padding: '24px',
};

const h2 = {
  fontSize: '24px',
  fontWeight: '700',
  color: '#1e293b',
  margin: '0 0 16px 0',
};

const h3 = {
  fontSize: '18px',
  fontWeight: '700',
  color: '#1e293b',
  margin: '0 0 12px 0',
};

const text = {
  fontSize: '16px',
  color: '#475569',
  lineHeight: '1.6',
  margin: '0 0 16px 0',
};

const smallText = {
  fontSize: '14px',
  color: '#64748b',
  margin: '0 0 20px 0',
};

const hr = {
  borderColor: '#e2e8f0',
  margin: '0',
};

const metricsGrid = {
  width: '100%',
  borderCollapse: 'collapse' as const,
};

const metricCard = {
  padding: '16px',
  textAlign: 'center' as const,
  verticalAlign: 'top' as const,
};

const iconBox = (color: string) => ({
  display: 'inline-block',
  width: '56px',
  height: '56px',
  borderRadius: '12px',
  background: color,
  fontSize: '28px',
  lineHeight: '56px',
  marginBottom: '12px',
});

const metricValue = {
  fontSize: '32px',
  fontWeight: '800',
  color: '#1e293b',
  marginBottom: '4px',
};

const metricLabel = {
  fontSize: '13px',
  color: '#64748b',
  fontWeight: '500',
};

const list = {
  padding: '0 0 0 20px',
  margin: '0',
};

const listItem = {
  fontSize: '15px',
  color: '#475569',
  lineHeight: '1.8',
  marginBottom: '8px',
};

const buttonContainer = {
  textAlign: 'center' as const,
  padding: '24px',
};

const button = {
  backgroundColor: '#007B3E',
  borderRadius: '8px',
  color: '#ffffff',
  fontSize: '16px',
  fontWeight: '700',
  textDecoration: 'none',
  textAlign: 'center' as const,
  display: 'inline-block',
  padding: '14px 32px',
};

const footer = {
  padding: '24px',
  textAlign: 'center' as const,
};

const footerText = {
  fontSize: '13px',
  color: '#64748b',
  lineHeight: '1.6',
  margin: '0 0 8px 0',
};

const footerTextSmall = {
  fontSize: '12px',
  color: '#94a3b8',
  margin: '0',
};

const link = {
  color: '#007B3E',
  textDecoration: 'underline',
};