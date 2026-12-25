"""Mixtures, alloys, everyday materials and the living helpers they need.

These have no single formula, so they are recipes, not balanced equations.
One per line:  id | name | symbol | recipe | conditions | fact
A recipe of "gift" makes the item a free gift once the item named in the conditions column is found.
Conditions use the same words as chemistry.py.
Dangerous ones carry a warning in hazards.py. Explosives stay out.
"""

MATERIALS = """
# Helpers. Life supplies these: the game cannot build a cell.
chlorophyll|Green leaf|leaf|gift|H2O|Chlorophyll in a leaf catches sunlight.
yeast|Yeast|yst|gift|glucose|A single-celled fungus that ferments sugar.
enzyme|Enzymes|enz|gift|glucose|Proteins that each speed up particular reactions.

# States of water
ice|Ice|ice|H2O|T2-272|Water molecules locked in an open lattice, which is why ice floats.
steam|Steam|stm|H2O|T374-2000|Water as an invisible gas. The white cloud you see is tiny droplets.

# Nature
air|Air|air|4 N2 + O2|T200-400|About 78% nitrogen and 21% oxygen, with a little argon.
seawater|Sea water|sea|4 H2O + NaCl|T272-373|Salty because rivers and undersea vents keep adding dissolved rock. Real sea water is about 3.5% salt; this short recipe is far saltier.
sand|Sand|snd|2 SiO2|T200-600|Rock ground down by weather.
clay|Clay|cly|Al2Si2O5(OH)4 + H2O|T273-350|Soft when wet, permanent when fired.
marble|Marble|mbl|3 CaCO3|T800-1200 P2000|Limestone recrystallised by heat and pressure.
diamond|Diamond|dia|6 C|T1600-2500 P50000|Carbon squeezed deep in the mantle.
graphite|Graphite|gph|6 C|T2500-3500|Sheets of carbon that slide apart: pencil "lead".

# Alloys
steel|Steel|stl|20 Fe + C|T1700-2200|Iron with about 1% carbon, far stronger than iron alone. Above about 2% it is cast iron, which is brittle.
stainless|Stainless steel|ss|6 Fe + 2 Cr + Ni|T1800-2300|Chromium forms an invisible skin that heals itself.
bronze|Bronze|brz|7 Cu + Sn|T1200-1600|The alloy that named an age.
brass|Brass|brs|2 Cu + Zn|T1200-1500|Golden and easy to work.
solder|Solder|sld|3 Sn + 2 Pb|T460-700|Melts at a lower temperature than either metal.
electrum|Electrum|elm|Au + Ag|T1300-1600|Natural gold-silver, used for the first coins.
sterling|Sterling silver|stg|7 Ag + Cu|T1200-1500|92.5% silver. The copper stiffens it.
duralumin|Duralumin|dur|18 Al + Cu + Mg|T900-1100|Aircraft aluminium.
nitinol|Nitinol|nit|Ni + Ti|T1600-2000|Bent wire that springs back when warmed.
neomagnet|Neodymium magnet|NdFeB|2 Nd + 14 Fe + B|T1600-1900|The magnets in earbuds and electric cars.

# Made by people
glass|Glass|gls|6 SiO2 + 2 NaHCO3 + CaCO3|T1600-2000|Melted sand that cooled too fast to crystallise.
borosilicate|Heat-proof glass|bsg|6 SiO2 + B2O3 + 2 NaHCO3|T1700-2100|Barely expands, so it survives sudden heat.
porcelain|Porcelain|por|2 clay + SiO2|T1500-1700|Fired white clay and quartz.
brick|Brick|brk|clay + sand|T1100-1400|Fired clay, used for thousands of years.
cement|Cement|cem|2 Ca3SiO5 + Ca2SiO4|T270-400|The powder that binds modern cities.
concrete|Concrete|con|cement + 2 sand + 3 H2O|T278-330|It sets by reacting with water, not by drying.
mortar|Lime mortar|mor|Ca(OH)2 + 2 sand|T278-330|Hardens slowly by taking carbon dioxide back from the air.
cellulose|Cellulose|cel|6 glucose|T290-310 cat:enzyme|Chains of glucose: wood, cotton and paper.
starch|Starch|sta|4 glucose|T290-310 cat:enzyme|Glucose stored by plants.
paper|Paper|ppr|2 cellulose + H2O|T330-380|Matted plant fibres.
charcoal|Charcoal|chc|cellulose|T600-900|Wood heated without air.
polyethylene|Polyethylene|PE|8 C2H4|T350-550 P100|The most common plastic.
dough|Dough|dgh|starch + H2O + NaCl|T285-310|Flour, water and salt.
bread|Bread|brd|dough + yeast|T450-500|Yeast's gas makes the dough rise before baking. The oven then kills the yeast and browns the crust.
"""


def materials():
    for line in MATERIALS.strip().splitlines():
        if line and not line.startswith("#"):
            yield [part.strip() for part in line.split("|")]
