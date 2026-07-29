import {
  Html,
  Head,
  Body,
  Container,
  Text,
  Button,
  Heading,
  Hr,
  Preview,
  Section,
} from "@react-email/components";

interface Props {
  inviterName: string;
  householdName: string;
  inviteUrl: string;
}

export default function InvitationEmail({
  inviterName,
  householdName,
  inviteUrl,
}: Props) {
  return (
    <Html>
      <Head />
      <Preview>
        {inviterName} invited you to join {householdName} on NestExpense
      </Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={h1}>NestExpense</Heading>
          <Section style={section}>
            <Heading style={h2}>You&apos;re invited!</Heading>
            <Text style={text}>
              <strong>{inviterName}</strong> has invited you to join the{" "}
              <strong>{householdName}</strong> household on NestExpense — a simple
              way for families to track shared expenses together.
            </Text>
            <Button href={inviteUrl} style={button}>
              Accept Invitation
            </Button>
            <Text style={smallText}>
              Or paste this link into your browser:
              <br />
              <span style={link}>{inviteUrl}</span>
            </Text>
          </Section>
          <Hr style={hr} />
          <Text style={footer}>
            This invitation expires in 7 days. If you didn&apos;t expect this
            email, you can safely ignore it.
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

const main = {
  backgroundColor: "#f8fafc",
  fontFamily:
    '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Oxygen-Sans,Ubuntu,Cantarell,"Helvetica Neue",sans-serif',
};

const container = {
  margin: "0 auto",
  padding: "32px 24px",
  maxWidth: "560px",
};

const h1 = {
  color: "#6366f1",
  fontSize: "20px",
  fontWeight: "700" as const,
  margin: "0 0 32px",
  textAlign: "center" as const,
};

const h2 = {
  color: "#0f172a",
  fontSize: "28px",
  fontWeight: "700" as const,
  margin: "0 0 16px",
};

const section = {
  backgroundColor: "#ffffff",
  borderRadius: "16px",
  padding: "40px 32px",
  border: "1px solid #e2e8f0",
};

const text = {
  color: "#475569",
  fontSize: "16px",
  lineHeight: "26px",
  margin: "0 0 24px",
};

const button = {
  backgroundColor: "#6366f1",
  borderRadius: "10px",
  color: "#ffffff",
  fontSize: "16px",
  fontWeight: "600" as const,
  textDecoration: "none",
  textAlign: "center" as const,
  display: "block",
  padding: "14px 24px",
  margin: "24px 0",
};

const smallText = {
  color: "#64748b",
  fontSize: "13px",
  lineHeight: "20px",
  margin: "16px 0 0",
};

const link = {
  color: "#6366f1",
  wordBreak: "break-all" as const,
};

const hr = {
  borderColor: "#e2e8f0",
  margin: "32px 0 16px",
};

const footer = {
  color: "#94a3b8",
  fontSize: "12px",
  textAlign: "center" as const,
};
