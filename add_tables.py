import random
from pathlib import Path

root = Path("redesign/www.formfactory.cz/skupinove-lekce")
random.seed(42)

audiences = [
    "Pro začátečníky",
    "Pro začátečníky i pokročilé",
    "Pro všechny úrovně",
    "Pro pokročilé"
]

durations = [
    "30 min",
    "45 min",
    "60 min",
    "45/60 min"
]

goals = [
    "Zlepšení fyzické kondice",
    "Posílení celého těla",
    "Zlepšení koordinace pohybu",
    "Flexibilita a mobilita",
    "Posílení středu těla",
    "Rozvoj síly a vytrvalosti",
    "Zlepšení stability a rovnováhy",
    "Spalování kalorií"
]

includes = """
<link rel="stylesheet" href="../../../components/lesson-info/lesson-info.css">
<script defer src="../../../components/lesson-info/lesson-info.js"></script>
"""

target = '<p class="wp-block-paragraph">'

def generate_component():
    audience = random.choice(audiences)
    duration = random.choice(durations)

    difficulty = random.randint(1, 5)

    if audience == "Pro začátečníky":
        difficulty = random.randint(1, 2)
    elif audience == "Pro pokročilé":
        difficulty = random.randint(4, 5)

    goal = " / ".join(
        random.sample(goals, random.randint(2, 3))
    )

    return f"""
<lesson-info
    audience="{audience}"
    duration="{duration}"
    difficulty="{difficulty}"
    goal="{goal}">
</lesson-info>
"""

for file in root.glob("*/index.html"):
    html = file.read_text(encoding="utf-8")

    if file.parent.name == "pilates" or "<lesson-info" in html:
        print(f"[SKIP] {file}")
        continue

    if html.count(target) != 1:
        print(f"[WARNING] {file}: {html.count(target)} matches")
        continue

    html = html.replace("</head>", includes + "</head>", 1)
    html = html.replace(target, generate_component() + target, 1)

    file.write_text(html, encoding="utf-8")
    print(f"[OK] {file}")