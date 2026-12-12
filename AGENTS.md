# Agent Operating Contract — Quantum Convergence Lab

**Rigor Level:** `spec-lite`
**Author Lock:** All commits and docs authored solely by **Pushkar Kumar**. Never add `Co-Authored-By:` or AI attribution.

## Hardware & Verification Discipline
- Local host: `7.77 GB` RAM / 2-core Intel i3 Windows. Keep all Python runs pure `numpy`/`scipy` (`< 15s`), use `python` (never `python3`), and never require heavy C/Fortran builds locally.
- Run `python scripts/verify.py` before committing. Never add trivial `assert True` tests, bare `except:`, or default purple/violet AI-slop UI styling.
- GitHub Actions CI (`ci.yml`) validates pytest + spec_lint on every push; `pages.yml` publishes `site/` to GitHub Pages.
