import * as React from 'npm:react@18.3.1'
import { Body, Container, Head, Heading, Hr, Html, Img, Preview, Text } from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

/** The inbox that receives every reservation and payment notice. */
export const ORDERS_EMAIL = 'orders@aionrings.com'

/** The aiOn wordmark, hosted from src/assets/email/aion-logo-email.png.asset.json. */
export const LOGO_URL =
  'https://www.aionrings.com/__l5e/assets-v1/c87bc2ea-e197-4823-9121-c18ceb2ca684/aion-logo-email.png'

interface Props {
  subject?: string
  heading?: string
  lines?: string[]
}

const Email = ({ heading, lines }: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>{heading || 'aiOn order notice'}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Img src={LOGO_URL} alt="aiOn" width="120" height="44" style={logo} />
        <Heading style={h1}>{heading || 'aiOn order notice'}</Heading>
        <Hr style={hr} />
        {(lines ?? []).map((line, i) =>
          line ? <Text key={i} style={row}>{line}</Text> : <Text key={i} style={gap}>&nbsp;</Text>
        )}
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: (data: Record<string, any>) => (typeof data.subject === 'string' && data.subject) || 'aiOn order notice',
  displayName: 'Order notice (to the orders inbox)',
  to: ORDERS_EMAIL,
  previewData: {
    subject: 'New aiOn Ring reservation: 2 rings',
    heading: 'New aiOn Ring reservation',
    lines: ['Name: Jane Doe', 'Email: jane@example.com', '', 'Rings (2):', '- 2 x size 8, Midnight Black'],
  },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: 'Arial, Helvetica, sans-serif' }
const container = { padding: '28px 25px', maxWidth: '560px' }
const logo = { display: 'block', margin: '0 0 18px', border: '0' }
const h1 = { fontSize: '22px', color: '#0a1729', margin: '0 0 16px', fontWeight: 600 }
const hr = { borderColor: '#e3e8ef', margin: '0 0 16px' }
const row = { fontSize: '15px', lineHeight: '22px', color: '#0a1729', margin: '0 0 4px' }
const gap = { fontSize: '8px', lineHeight: '8px', margin: '0' }
