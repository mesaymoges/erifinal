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
  Row,
  Column,
} from '@react-email/components';

interface SubscriptionConfirmationEmailProps {
  metrics?: {
    papers_et: number;
    institutions_et: number;
    institutions_non_et_incl_unknown: number;
    authors_et: number;
    authors_non_et_incl_unknown: number;
  };
}

const numberFormat = new Intl.NumberFormat();

export const SubscriptionConfirmationEmail = ({
  metrics = {
    papers_et: 0,
    institutions_et: 0,
    institutions_non_et_incl_unknown: 0,
    authors_et: 0,
    authors_non_et_incl_unknown: 0,
  },
}: SubscriptionConfirmationEmailProps) => {
  const previewText = "Welcome to ERI — Ethiopian Research Index! You're now subscribed to weekly updates.";

  return (
    <Html>
      <Head />
      <Preview>{previewText}</Preview>
      <Body style={main}>
        <Container style={container}>
          {/* Hero Banner with Flag Colors */}
          <Section style={heroSection}>
            <div style={flagStripe}>
              <div style={{ ...stripe, background: '#007B3E' }} />
              <div style={{ ...stripe, background: '#FDB813' }} />
              <div style={{ ...stripe, background: '#D62828' }} />
            </div>
            <Heading style={heroHeading}>
              Welcome to ERI
            </Heading>
            <Text style={heroSubheading}>
              Ethiopian Research Index
            </Text>
          </Section>

          {/* Confirmation Message */}
          <Section style={contentSection}>
            <Text style={greeting}>
              🎉 <strong>You're subscribed!</strong>
            </Text>
            <Text style={paragraph}>
              Thank you for joining the Ethiopian Research Index community. You'll now receive weekly updates featuring:
            </Text>
            <ul style={list}>
              <li style={listItem}>📰 Featured research stories from Ethiopian scholars</li>
              <li style={listItem}>📊 Updated rankings and metrics</li>
              <li style={listItem}>🏆 Top authors, institutions, and articles</li>
              <li style={listItem}>🤝 International collaboration highlights</li>
            </ul>
          </Section>

          {/* Snapshot Data Cards */}
          <Section style={snapshotSection}>
            <Heading style={sectionHeading}>
              Ethiopian Research Snapshot
            </Heading>
            <Text style={sectionSubheading}>
              All-time totals • Refreshed weekly
            </Text>

            <Row style={cardRow}>
              <Column style={card}>
                <div style={{ ...cardIcon, background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)' }}>
                  📚
                </div>
                <Text style={cardValue}>{numberFormat.format(metrics.papers_et)}</Text>
                <Text style={cardLabel}>Scientific Papers</Text>
              </Column>

              <Column style={card}>
                <div style={{ ...cardIcon, background: 'linear-gradient(135deg, #3B82F6 0%, #1D4ED8 100%)' }}>
                  🏛️
                </div>
                <Text style={cardValue}>{numberFormat.format(metrics.institutions_et)}</Text>
                <Text style={cardLabel}>Ethiopian Institutions</Text>
              </Column>
            </Row>

            <Row style={cardRow}>
              <Column style={card}>
                <div style={{ ...cardIcon, background: 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)' }}>
                  🌍
                </div>
                <Text style={cardValue}>{numberFormat.format(metrics.institutions_non_et_incl_unknown)}</Text>
                <Text style={cardLabel}>International Partners</Text>
              </Column>

              <Column style={card}>
                <div style={{ ...cardIcon, background: 'linear-gradient(135deg, #EF4444 0%, #DC2626 100%)' }}>
                  👥
                </div>
                <Text style={cardValue}>{numberFormat.format(metrics.authors_et)}</Text>
                <Text style={cardLabel}>Ethiopian Authors</Text>
              </Column>
            </Row>
          </Section>

          {/* CTA Button */}
          <Section style={buttonSection}>
            <Link style={button} href="https://simple-search-system.vercel.app/">
              Explore the Index
            </Link>
          </Section>

          <Hr style={divider} />

          {/* Footer */}
          <Section style={footer}>
            <Text style={footerText}>
              <strong>Ethiopian Research Index (ERI)</strong>
            </Text>
            <Text style={footerText}>
              Weekly updates, rankings, and stories from Ethiopian research
            </Text>
            <Text style={footerLinks}>
              <Link href="https://simple-search-system.vercel.app/about" style={footerLink}>
                About
              </Link>
              {' • '}
              <Link href="https://simple-search-system.vercel.app/methodology" style={footerLink}>
                Methodology
              </Link>
              {' • '}
              <Link href="https://simple-search-system.vercel.app/contact" style={footerLink}>
                Contact
              </Link>
            </Text>
            <Text style={footerSmall}>
              You're receiving this because you subscribed to ERI updates.
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
};

export default SubscriptionConfirmationEmail;

// Styles
const main = {
  backgroundColor: '#f5f5f5',
  fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
  padding: '20px 0',
};

const container = {
  backgroundColor: '#ffffff',
  margin: '0 auto',
  maxWidth: '600px',
  borderRadius: '12px',
  overflow: 'hidden',
  boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
};

const heroSection = {
  background: 'linear-gradient(135deg, #1E2A5E 0%, #007B3E 100%)',
  padding: '48px 24px',
  textAlign: 'center' as const,
  position: 'relative' as const,
};

const flagStripe = {
  display: 'flex',
  height: '6px',
  marginBottom: '24px',
  borderRadius: '3px',
  overflow: 'hidden',
};

const stripe = {
  flex: 1,
  height: '100%',
};

const heroHeading = {
  color: '#ffffff',
  fontSize: '42px',
  fontWeight: '800',
  margin: '0 0 8px 0',
  lineHeight: '1.2',
};

const heroSubheading = {
  color: '#FDB813',
  fontSize: '18px',
  fontWeight: '600',
  margin: '0',
  letterSpacing: '0.5px',
};

const contentSection = {
  padding: '32px 24px',
};

const greeting = {
  fontSize: '20px',
  lineHeight: '1.5',
  margin: '0 0 16px 0',
  color: '#2E2E2E',
};

const paragraph = {
  fontSize: '16px',
  lineHeight: '1.6',
  color: '#4B5563',
  margin: '0 0 16px 0',
};

const list = {
  margin: '0 0 24px 0',
  padding: '0 0 0 24px',
};

const listItem = {
  fontSize: '15px',
  lineHeight: '1.8',
  color: '#4B5563',
  marginBottom: '8px',
};

const snapshotSection = {
  padding: '32px 24px',
  backgroundColor: '#F8FAFC',
};

const sectionHeading = {
  fontSize: '24px',
  fontWeight: '700',
  color: '#2E2E2E',
  margin: '0 0 4px 0',
  textAlign: 'center' as const,
};

const sectionSubheading = {
  fontSize: '14px',
  color: '#64748B',
  margin: '0 0 24px 0',
  textAlign: 'center' as const,
};

const cardRow = {
  marginBottom: '16px',
};

const card = {
  backgroundColor: '#ffffff',
  borderRadius: '12px',
  padding: '20px',
  textAlign: 'center' as const,
  border: '1px solid #E2E8F0',
  margin: '0 8px',
  boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
};

const cardIcon = {
  width: '48px',
  height: '48px',
  borderRadius: '12px',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: '24px',
  marginBottom: '12px',
};

const cardValue = {
  fontSize: '28px',
  fontWeight: '800',
  color: '#2E2E2E',
  margin: '8px 0 4px 0',
  lineHeight: '1',
};

const cardLabel = {
  fontSize: '13px',
  color: '#64748B',
  fontWeight: '500',
  margin: '0',
  lineHeight: '1.4',
};

const buttonSection = {
  padding: '24px',
  textAlign: 'center' as const,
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
  boxShadow: '0 4px 6px rgba(0, 123, 62, 0.2)',
};

const divider = {
  borderColor: '#E2E8F0',
  margin: '24px 0',
};

const footer = {
  padding: '24px',
  textAlign: 'center' as const,
};

const footerText = {
  fontSize: '14px',
  color: '#64748B',
  margin: '4px 0',
  lineHeight: '1.5',
};

const footerLinks = {
  fontSize: '13px',
  color: '#64748B',
  margin: '12px 0',
};

const footerLink = {
  color: '#007B3E',
  textDecoration: 'none',
  fontWeight: '500',
};

const footerSmall = {
  fontSize: '12px',
  color: '#94A3B8',
  margin: '12px 0 0 0',
};