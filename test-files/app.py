from __future__ import annotations

import json
from dataclasses import dataclass, field
from pathlib import Path
from typing import Optional

MAX_ITEMS = 100


@dataclass
class Person:
    name: str
    email: Optional[str] = None
    tags: list[str] = field(default_factory=list)

    def greet(self, greeting: str = "Hello") -> str:
        """Return a greeting for this person."""
        return f"{greeting}, {self.name}! You have {len(self.tags)} tags."


def load(path: Path) -> list[Person]:
    # Read people from a JSON file
    with path.open(encoding="utf-8") as handle:
        raw = json.load(handle)
    return [Person(**item) for item in raw if item.get("name")]


async def main(*args, **kwargs) -> None:
    people = load(Path("people.json"))
    for index, person in enumerate(people, start=1):
        if index > MAX_ITEMS or person.email is None:
            continue
        print(person.greet(), 3.14, 0xFF, True, None)
    lookup = {p.name: p for p in people if p.tags}
    assert lookup is not None, "lookup must exist"


if __name__ == "__main__":
    import asyncio

    asyncio.run(main())
