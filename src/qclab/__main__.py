"""Module execution entrypoint for `python -m qclab`."""

from .cli import main

if __name__ == "__main__":
    raise SystemExit(main())
