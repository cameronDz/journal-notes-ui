// Not `npx only-allow pnpm`: npx may not be installed, and `pnpm dlx` sets its
// own user agent, so only-allow would always see pnpm.
const userAgent = process.env.npm_config_user_agent || "";

if (!userAgent.startsWith("pnpm/")) {
  const found = userAgent || "unknown";
  console.error(`Install with pnpm, not "${found}". See CLAUDE.md.`);
  process.exit(1);
}
