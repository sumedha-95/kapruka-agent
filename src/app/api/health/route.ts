export const dynamic = 'force-dynamic';

// Deployment sanity check — reports whether server runtime env vars are present
// (booleans only, never values).
export async function GET() {
  return Response.json({
    ok: true,
    provider: process.env.LLM_PROVIDER ?? 'anthropic',
    hasAnthropicKey: Boolean(process.env.ANTHROPIC_API_KEY),
    hasModelOverride: Boolean(process.env.ANTHROPIC_MODEL),
  });
}
