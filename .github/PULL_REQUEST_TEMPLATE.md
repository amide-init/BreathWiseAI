## Summary

<!-- Briefly describe what this PR changes and why. -->

## Type of Change

- [ ] Bug fix
- [ ] New feature
- [ ] Refactor / code quality
- [ ] Documentation / CI

## Verification Checklist

- [ ] `pnpm --dir client typecheck && pnpm --dir client lint && pnpm --dir client test && pnpm --dir client build`
- [ ] `cd functions && ruff check app tests && pytest -v`
- [ ] No server secrets (`GEMINI_API_KEY`, `WAQI_API_TOKEN`) exposed in `client/`
- [ ] AI safety & data-freshness invariants preserved (no fabricated readings or unsafe windows)
