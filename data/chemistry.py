"""Everyday and educational compounds, and how they form.

One per line:  id | name | equation | conditions | fact
  id          the formula, or id=formula when a name is clearer (glucose=C6H12O6)
  equation    balanced. Atoms and compounds are written by id. Element symbols mean atoms.
  conditions  space separated:
                T300-900   temperature window in kelvin
                P10        at least 10 atm
                spark      a spark can stand in for the low end of the temperature window
                elec       needs electricity
                light      needs light
                short:A<B  what forms when A is scarce: with as much A as B, a richer recipe wins if it can run
                cat:ID     a catalyst: it must be on the bench but is not used up
Every equation is checked for balance when the game is built.
Dangerous substances from ordinary textbook chemistry are included, each with a warning in hazards.py.
Explosives, chemical weapons, cyanides and recipes for accidents with household products stay out.
Temperature windows are rounded for play and have not been checked against sources.
"""

COMPOUNDS = """
# Gases and elements joined to themselves
N2|Nitrogen gas|2 N -> N2|T2-6000|Held by a triple bond, one of the strongest there is. Most of the air.
O2|Oxygen gas|2 O -> O2|T2-4000|What your cells burn food with.
Cl2|Chlorine gas|2 Cl -> Cl2|T2-1500|A yellow-green gas. In small doses it keeps drinking water safe.
F2|Fluorine gas|2 F -> F2|T2-1500|A pale gas, the most eager of all elements to react.
O3|Ozone|3 O2 -> 2 O3|T150-400 light|Ultraviolet light makes it high up, forming the ozone layer.
S8|Sulfur crystals|8 S -> S8|T200-700|Eight sulfur atoms in a crown-shaped ring.

# Oxides
CO|Carbon monoxide|2 C + O2 -> 2 CO|T1100-3000 short:O2<C|Carbon burning short of oxygen. It is poisonous and has no colour or smell, which is why homes have alarms for it. In furnaces it pulls oxygen out of iron ore.
SO2|Sulfur dioxide|S + O2 -> SO2|T500-2000 spark|The sharp smell of a struck match. Volcanoes pour it out.
NO|Nitric oxide|N2 + O2 -> 2 NO|T2000-3500 spark|Lightning forces the air's nitrogen and oxygen together, feeding the soil. Your body also uses a trace as a signal.
NO2|Nitrogen dioxide|2 NO + O2 -> 2 NO2|T270-420|Nitric oxide turns into it on meeting air.
H2S|Hydrogen sulfide|H2 + S -> H2S|T500-900|Given off by volcanoes and rotting things.
CO2|Carbon dioxide|C + O2 -> CO2|T900-2500 spark|What burning and breathing give off.
MgO|Magnesium oxide|2 Mg + O2 -> 2 MgO|T750-3000 spark|The white ash of a burning magnesium ribbon.
Al2O3|Alumina|4 Al + 3 O2 -> 2 Al2O3|T700-2500|Ruby and sapphire are this with a trace of impurity.
SiO2|Silica (quartz)|Si + O2 -> SiO2|T900-2000|Sand, quartz and flint are mostly this.
Fe2O3|Rust|4 Fe + 3 O2 -> 2 Fe2O3|T260-600 cat:H2O|Iron rusts far faster when water is around. Real rust also holds some water.
Fe3O4|Magnetite|3 Fe + 2 O2 -> Fe3O4|T800-1800|A natural magnet: the lodestone of early compasses.
CuO|Copper(II) oxide|2 Cu + O2 -> 2 CuO|T600-1200|The black layer on heated copper.
ZnO|Zinc oxide|2 Zn + O2 -> 2 ZnO|T700-2000|The white in sunscreen.
TiO2|Titanium dioxide|Ti + O2 -> TiO2|T800-2500|The most widely used white pigment.
PbO|Lead oxide|2 Pb + O2 -> 2 PbO|T600-1200|Once used in glazes and glass.
SnO2|Cassiterite|Sn + O2 -> SnO2|T900-2000|The main ore of tin.
B2O3|Boron oxide|4 B + 3 O2 -> 2 B2O3|T900-2500|Goes into heat-proof glass.
CaO|Quicklime|2 Ca + O2 -> 2 CaO|T700-1500 spark|Calcium burns brick-red. Roasting limestone makes the same lime, one of humanity's oldest chemical processes.

# Hydrides and acids
NH3|Ammonia|N2 + 3 H2 -> 2 NH3|T650-900 P100 cat:Fe|The Haber process. Its fertiliser helps feed billions of people.
CH4|Methane|C + 2 H2 -> CH4|T700-1200 P10 cat:Ni|The main part of natural gas.
HCl|Hydrogen chloride|H + Cl -> HCl|T2-3000|Dissolved in water it is the acid in your stomach.
H2CO3|Carbonic acid|CO2 + H2O -> H2CO3|T270-320 P2|Forms when carbon dioxide dissolves in water. Only a little of the gas changes this way.
CH3COOH|Vinegar (acetic acid)|C2H5OH + O2 -> CH3COOH + H2O|T290-310 cat:enzyme|Microbes turn wine sour this way.

# Bases and salts
NaOH|Caustic soda|2 Na + 2 H2O -> 2 NaOH + H2|T270-373|Sodium reacts violently with water and gives off hydrogen.
Ca(OH)2|Slaked lime|CaO + H2O -> Ca(OH)2|T270-600|The binder in old mortar.
NaCl|Table salt|Na + Cl -> NaCl|T2-1500|A violent metal and a poisonous gas make dinner seasoning.
KCl|Potassium chloride|K + Cl -> KCl|T2-1500|A common fertiliser and salt substitute.
MgCl2|Magnesium chloride|Mg + 2 Cl -> MgCl2|T2-1500|Part of what makes sea water taste bitter.
CaCl2|Calcium chloride|Ca + 2 Cl -> CaCl2|T2-1500|Melts ice on roads.
NaF|Sodium fluoride|Na + F -> NaF|T2-1500|Added to toothpaste.
CaF2|Fluorite|Ca + 2 F -> CaF2|T2-1600|The mineral that gave fluorescence its name.
KI|Potassium iodide|K + I -> KI|T2-900|Added to salt to prevent iodine deficiency.
AgCl|Silver chloride|Ag + Cl -> AgCl|T2-700|Darkens in light: the basis of early photography.
NH4Cl|Sal ammoniac|NH3 + HCl -> NH4Cl|T200-550|Two invisible gases meet and make white smoke.
CaCO3|Limestone|CaO + CO2 -> CaCO3|T270-1000|Chalk, marble, shells and coral.
NaHCO3|Baking soda|NaOH + H2CO3 -> NaHCO3 + H2O|T270-340|Releases gas when heated, which makes cakes rise.
FeS|Iron sulfide|Fe + S -> FeS|T900-1400|The classic demonstration that a compound is not a mixture.
FeS2|Pyrite|Fe + 2 S -> FeS2|T500-900 P2|Fool's gold.
ZnS|Zinc blende|Zn + S -> ZnS|T600-1500|With a trace of copper added, it glows in the dark after being lit.
PbS|Galena|Pb + S -> PbS|T400-1200|The main ore of lead.
Ag2S|Silver tarnish|2 Ag + S -> Ag2S|T270-500|The black film on old silver.

# Silicates and cement minerals
Mg2SiO4|Olivine|2 MgO + SiO2 -> Mg2SiO4|T1500-2100|Much of Earth's upper mantle.
CaSiO3|Wollastonite|CaO + SiO2 -> CaSiO3|T1300-1800|The slag that carries sand out of a blast furnace.
Ca2SiO4|Belite|2 CaCO3 + SiO2 -> Ca2SiO4 + 2 CO2|T1500-1750|A main mineral of Portland cement.
Ca3SiO5|Alite|Ca2SiO4 + CaO -> Ca3SiO5|T1700-1900|The mineral that makes cement set hard.
Al2Si2O5(OH)4|Kaolin clay|Al2O3 + 2 SiO2 + 2 H2O -> Al2Si2O5(OH)4|T400-600 P100|The white clay of porcelain.

# Metals from their ores
Fe|Smelted iron|2 Fe2O3 + 3 C -> 4 Fe + 3 CO2|T1100-2000|The blast furnace: carbon steals the oxygen.
Cu|Smelted copper|2 CuO + C -> 2 Cu + CO2|T900-1500|Charcoal turns the black oxide into bright metal.
Sn|Smelted tin|SnO2 + C -> Sn + CO2|T1200-1800|Needed for bronze.
Pb|Smelted lead|2 PbO + C -> 2 Pb + CO2|T900-1400|One of the easiest metals to win.
Al|Smelted aluminium|2 Al2O3 -> 4 Al + 3 O2|T1200-1350 elec|The Hall-Heroult process. Electricity made aluminium cheap.

# Hydrocarbons
C2H6|Ethane|2 CH4 -> C2H6 + H2|T1000-1300|The second part of natural gas.
C2H4|Ethylene|C2H6 -> C2H4 + H2|T1000-1300|Ripens fruit and makes plastic.
C3H8|Propane|C2H6 + CH4 -> C3H8 + H2|T700-1100 P5|Barbecue gas.
C4H10|Butane|2 C2H6 -> C4H10 + H2|T700-1100 P5|Lighter fuel.
C8H18|Octane|2 C4H10 -> C8H18 + H2|T700-1100 P5|Found in petrol. The octane rating is named for a branched form of it, iso-octane.
C6H6|Benzene|6 C + 3 H2 -> C6H6|T900-1400 P5|A ring of six carbons at the heart of countless molecules.

# Life chemistry
glucose=C6H12O6|Glucose|6 CO2 + 6 H2O -> glucose + 6 O2|T280-315 light cat:chlorophyll|Photosynthesis. Almost all food starts here.
fructose=C6H12O6|Fructose|glucose -> fructose|T325-360 cat:enzyme|Fruit sugar: the same atoms as glucose, arranged differently. Factories use an enzyme like this to turn corn syrup sweeter.
C12H22O11|Table sugar|glucose + fructose -> C12H22O11 + H2O|T290-320 cat:enzyme|Plants join two simple sugars, glucose and fructose.
C2H5OH|Ethanol|glucose -> 2 C2H5OH + 2 CO2|T285-310 cat:yeast|Fermentation, the chemistry of beer and wine.
C3H6O3|Lactic acid|glucose -> 2 C3H6O3|T290-320 cat:enzyme|Sours yoghurt, and builds up in hard-working muscle.
CO(NH2)2|Urea|2 NH3 + CO2 -> CO(NH2)2 + H2O|T400-500 P100|A common fertiliser. In 1828 it was made from non-living chemicals, by another route, showing that living chemistry is ordinary chemistry.
glycine=C2H5NO2|Glycine|2 CH4 + NH3 + 2 H2O -> glycine + 5 H2|T300-400 spark|Sparks through simple gases made amino acids in the Miller-Urey experiment.
alanine=C3H7NO2|Alanine|3 CH4 + NH3 + 2 H2O -> alanine + 6 H2|T300-400 spark|An amino acid also found in meteorites.
"""


def compounds():
    for line in COMPOUNDS.strip().splitlines():
        if line and not line.startswith("#"):
            yield [part.strip() for part in line.split("|")]
