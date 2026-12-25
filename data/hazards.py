"""Warnings shown when a dangerous substance is found or looked up.

Keyed by item id. Say what the danger is and, where it helps, what keeps people safe.
Radioactivity is not listed here: the app works that out from the isotope table.
"""

HAZARDS = {
    # Gases
    "H2": "Very flammable, and it can explode when mixed with air. Its flame is almost invisible in daylight.",
    "Cl2": "Poisonous gas that burns the lungs and eyes. Never mix bleach with other cleaners, which can release it.",
    "F2": "Highly toxic and very reactive gas. It attacks almost everything, including skin and glass.",
    "O3": "Irritates and damages the lungs at ground level. High in the sky it shields us from ultraviolet light.",
    "SO2": "Irritating gas that harms the lungs and causes acid rain.",
    "H2S": "Very poisonous gas that smells of rotten eggs. It can dull the sense of smell, so never rely on your nose.",
    "NO": "Poisonous gas, made by lightning and hot engines.",
    "NO2": "Brown, poisonous gas that damages the lungs. It colours city smog.",
    "CO": "Poisonous gas with no colour or smell. Fit an alarm, and never run engines or charcoal grills indoors.",
    "CO2": "Harmless in the small amounts in air, but enough of it in a closed space can suffocate.",
    "NH3": "Choking gas that burns eyes and lungs.",
    "HCl": "Corrosive: burns skin, eyes and lungs.",
    "CH4": "Very flammable. A leak can explode, which is why gas is given a warning smell.",
    "C3H8": "Very flammable, and heavier than air, so leaks pool near the floor.",
    "C4H10": "Very flammable, and heavier than air, so leaks pool near the floor.",
    "C2H6": "Very flammable gas.",
    "C2H4": "Very flammable gas.",
    # Liquids and solids
    "C8H18": "Flammable, and its vapour is harmful to breathe.",
    "C6H6": "Causes cancer and is very flammable.",
    "C2H5OH": "Flammable. Drinking it damages the body.",
    "CH3COOH": "Concentrated acetic acid burns. Kitchen vinegar is only a few percent.",
    "NaOH": "Corrosive: causes deep burns and can blind.",
    "CaO": "Burns skin and eyes, and gets very hot with water.",
    "Ca(OH)2": "Corrosive: can burn skin and damage eyes.",
    "PbO": "Lead compounds are poisonous and build up in the body.",
    "PbS": "Contains lead: wash hands after handling.",
    "cement": "Wet cement can burn skin.",
    "mortar": "Wet lime mortar can burn skin.",
    "solder": "Traditional solder contains lead. Wash hands after use.",
    "NaF": "Poisonous if swallowed in quantity. Toothpaste holds only a little.",
    # Elements
    "Li": "Reacts with water, giving off hydrogen, which can burn.",
    "Na": "Bursts into flame or spits on contact with water.",
    "K": "Reacts violently with water.",
    "Rb": "Reacts explosively with water.",
    "Cs": "Reacts explosively with water.",
    "Be": "Its dust causes serious lung disease.",
    "F": "Atoms pair up into fluorine, a very poisonous gas.",
    "Cl": "Atoms pair up into chlorine, a poisonous gas.",
    "P": "The white form is poisonous and catches fire in air.",
    "As": "A well-known poison.",
    "Br": "A poisonous liquid that burns the skin and gives off choking fumes.",
    "Cd": "Poisonous, and damages the kidneys.",
    "Hg": "Poisonous, especially as vapour.",
    "Tl": "Very poisonous, even through skin.",
    "Pb": "Poisonous, and builds up in the body. It harms children most.",
}
