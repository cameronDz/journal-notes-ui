// preinstall guard: fails the install unless pnpm runs it. Replaces
// `npx only-allow pnpm`: npx isn't installed on the Windows dev machine, and
// `pnpm dlx only-allow pnpm` can't work either, because pnpm dlx sets its own
// user agent, so only-allow would always see pnpm.
const userAgent = process.env.npm_config_user_agent || "";

if (!userAgent.startsWith("pnpm/")) {
  const found = userAgent || "unknown";
  // eslint-disable-next-line no-console
  console.error(`Install with pnpm, not "${found}". See CLAUDE.md.`);
  process.exit(1);
}
