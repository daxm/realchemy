"""The seals a player can earn.

A seal is earned by one of:
  item=ID           finding that item
  items=[ID, ...]   finding all of them
  tier=N            finding N things, or N of one kind with kind="atom" and so on
  (none)            something that happens at the bench; src/app.js awards it by id
`group` is the heading it is listed under on the Seals screen.
"""

SEALS = []


def add(group, id, name, how, fact, **need):
    SEALS.append(dict(group=group, id=id, name=name, how=how, fact=fact, **need))


def one(group, id, name, how, item, fact):
    add(group, id, name, how, fact, item=item)


def every(id, name, how, items, fact):
    add("Collections", id, name, how, fact, items=items.split())


def count(kind, n, id, name, fact):
    word = {"particle": "particles", "nucleus": "nuclei", "atom": "kinds of atom",
            "molecule": "molecules", "material": "materials", None: "things"}[kind]
    need = dict(tier=n, kind=kind) if kind else dict(tier=n)
    add("Milestones", id, name, f"Discover {n:,} {word}.", fact, **need)


# ---- Building blocks ----
G = "Building blocks"
one(G, "first_light", "First Light", "Make your first proton.", "p", "Protons are so stable that no decay has ever been observed.")
one(G, "neutral", "No Charge", "Make a neutron.", "n", "The neutron was not discovered until 1932.")
one(G, "heavy", "Heavy Water, Light Work", "Make a deuteron.", "d2", "Nearly all the deuterium that exists was made in the first few minutes after the Big Bang.")
one(G, "third", "Third of Its Name", "Make tritium.", "t", "Tritium is hydrogen with two neutrons, and it is radioactive.")
one(G, "rare_he", "The Lighter Twin", "Make helium-3.", "he3", "Helium-3 is very rare on Earth and useful for reaching extremely low temperatures.")
one(G, "alpha", "Alpha", "Make helium-4.", "he4", "An alpha particle is a helium-4 nucleus, thrown out by many heavy elements.")
one(G, "photon", "Let There Be Light", "Catch a gamma ray.", "gamma", "A photon from a nucleus can carry a million times the energy of visible light.")
one(G, "antimatter", "Through the Looking Glass", "Catch a positron.", "ep", "Antimatter was predicted before anyone saw it. Hospitals use positrons in PET scans.")
one(G, "ghost", "Ghost Particle", "Catch a neutrino.", "nu", "Trillions of neutrinos from the Sun pass through you every second.")
one(G, "anti_ghost", "The Other Ghost", "Catch an antineutrino.", "anu", "Nuclear reactors pour these out in enormous numbers.")

# ---- Landmarks among the nuclei and atoms ----
G = "Star forge"
one(G, "stardust", "Stardust", "Make carbon-12.", "12C", "Nearly all the carbon in your body was made inside stars that died before the Sun formed.")
one(G, "dating", "Keeper of Time", "Make carbon-14.", "14C", "Radiocarbon dating measures how much of it is left in once-living things.")
one(G, "breath", "Breath of Stars", "Make oxygen-16.", "16O", "Oxygen is the third most common element in the universe.")
one(G, "nickel", "Supernova Glow", "Make nickel-56.", "56Ni", "The decay of nickel-56 is what keeps a supernova shining for months.")
one(G, "iron56", "Heart of the Star", "Make iron-56.", "56Fe", "Once a massive star builds an iron core, it has only a short time left.")
one(G, "tech", "Made, Not Found", "Make technetium-99.", "99Tc", "Technetium was made by people before it was found in nature.")
one(G, "lead208", "End of the Line", "Make lead-208.", "208Pb", "Lead-208 is the heaviest stable nucleus.")
one(G, "midas", "Midas Touch", "Make gold-197.", "197Au", "Much of Earth's gold is thought to have been forged when neutron stars collided.")
one(G, "u235", "The Rare Sister", "Make uranium-235.", "235U", "Less than one part in a hundred of natural uranium is this kind.")
one(G, "heavy_metal", "Heavy Metal", "Make uranium-238.", "238U", "Uranium-238 has a half-life of 4.5 billion years, about the age of the Earth.")
one(G, "noble", "Keeps to Itself", "Make a helium atom.", "He", "Helium was spotted in the Sun's spectrum before it was found on Earth.")
one(G, "carbon", "Backbone of Life", "Make a carbon atom.", "C", "Carbon forms millions of different compounds.")
one(G, "tungsten", "Keep the Heat", "Make a tungsten atom.", "W", "Tungsten has the highest melting point of any metal.")
one(G, "far_end", "Edge of the Table", "Make an oganesson atom.", "Og", "Element 118, the last one with a name so far. Only a handful of its atoms have ever been made.")

# ---- Chemistry and materials ----
G = "Workshop"
one(G, "spark", "Just Add Spark", "Make water.", "H2O", "Rocket engines burning hydrogen and oxygen exhaust mostly steam.")
one(G, "bread_air", "Bread from Air", "Make ammonia.", "NH3", "The Haber process takes nitrogen from the air and feeds roughly half the people alive.")
one(G, "salt", "Worth Its Salt", "Make table salt.", "NaCl", "Salting is one of the oldest ways to preserve food.")
one(G, "sweet", "Sunlight Sugar", "Make glucose.", "glucose", "Plants build it from air and water using light.")
one(G, "cheers", "Cheers", "Make ethanol.", "C2H5OH", "People were fermenting drinks before they were writing.")
one(G, "urea", "Vital Spark", "Make urea.", "CO(NH2)2", "It helped overturn the idea that only living things can make the chemicals of life.")
one(G, "ozone", "Sunscreen for a Planet", "Make ozone.", "O3", "The ozone layer is slowly recovering since the chemicals that damaged it were restricted.")
one(G, "iron_age", "Iron Age", "Smelt iron.", "Fe", "Iron is the basis of steel.")
one(G, "steel", "Forged", "Make steel.", "steel", "A little carbon turns soft iron into something far stronger.")
one(G, "glass", "Clear Thinking", "Make glass.", "glass", "Glass lenses opened up both the very small and the very far away.")
one(G, "concrete", "Foundations", "Make concrete.", "concrete", "After water, concrete is the most used material on Earth.")
one(G, "paper", "Put It in Writing", "Make paper.", "paper", "Papermaking was developed in China about two thousand years ago.")
one(G, "loaf", "Daily Bread", "Bake bread.", "bread", "The holes are gas bubbles made by yeast.")
one(G, "diamond", "Under Pressure", "Make a diamond.", "diamond", "Diamond and graphite are both pure carbon, arranged differently.")
one(G, "magnet", "Attraction", "Make a neodymium magnet.", "neomagnet", "Among the strongest permanent magnets there are.")

# ---- Sets ----
every("trinity", "Three Hydrogens", "Make the proton, deuteron and tritium.", "p d2 t", "Same element, different weights: these are isotopes.")
every("nobles", "Noble Court", "Make every noble gas atom up to radon.", "He Ne Ar Kr Xe Rn", "For decades they were thought unable to form any compound.")
every("alkali", "Handle with Care", "Make the alkali metals.", "Li Na K Rb Cs Fr", "Each reacts with water more eagerly than the one above it, as far as anyone has tested.")
every("alkaline", "Second Column", "Make the alkaline earth metals.", "Be Mg Ca Sr Ba Ra", "Calcium and magnesium are essential to life.")
every("halogens", "Salt Formers", "Make fluorine, chlorine, bromine and iodine atoms.", "F Cl Br I", "Halogen means salt-former.")
every("coinage", "Coin of the Realm", "Make copper, silver and gold atoms.", "Cu Ag Au", "All three sit in one column of the periodic table.")
every("ancients", "Metals of Antiquity", "Make gold, silver, copper, lead, tin, iron and mercury atoms.", "Au Ag Cu Pb Sn Fe Hg", "These seven were known to the ancient world and linked to seven heavenly bodies.")
every("life", "Stuff of Life", "Make the atoms C, H, N, O, P and S.", "C H N O P S", "These six make up almost all of every living thing.")
every("platinum_group", "Precious Six", "Make the platinum group atoms.", "Ru Rh Pd Os Ir Pt", "They clean car exhaust and help run much of industry.")
every("rare_earths", "Not So Rare", "Make all the lanthanide atoms.", "La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu", "Rare earths are not really rare, but they are hard to separate.")
every("actinides", "Heavy Company", "Make the actinide atoms from actinium to fermium.", "Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm", "All of them are radioactive.")
every("first_row", "Opening Line", "Make the first ten elements.", "H He Li Be B C N O F Ne", "These fill the first two rows of the periodic table.")
every("diatomics", "Two by Two", "Make hydrogen, nitrogen, oxygen, fluorine and chlorine molecules.", "H2 N2 O2 F2 Cl2", "These elements normally travel in pairs.")
every("air_set", "Breathe In", "Make nitrogen, oxygen, argon and carbon dioxide.", "N2 O2 Ar CO2", "That is almost all of dry air.")
every("smelter", "Master Smelter", "Smelt iron, copper, tin, lead and aluminium.", "Fe Cu Sn Pb Al", "Each metal had to be prised away from oxygen or sulfur.")
every("alloys", "Alloyist", "Make bronze, brass, steel, solder and sterling silver.", "bronze brass steel solder sterling", "An alloy can be harder, tougher or easier to melt than what goes into it.")
every("builder", "Master Builder", "Make brick, cement, concrete, mortar and glass.", "brick cement concrete mortar glass", "Most of every city is made of these.")
every("fuels", "Full Tank", "Make methane, ethane, propane, butane and octane.", "CH4 C2H6 C3H8 C4H10 C8H18", "One carbon family, each member a little longer.")
every("carbon_pair", "Two Faces", "Make diamond and graphite.", "diamond graphite", "One of the hardest materials and one of the softest, from the same atoms.")

# ---- How much you have found ----
count(None, 4, "bronze", "Apprentice", "The shelf is filling.")
count(None, 8, "silver", "Journeyman", "Eight down.")
count(None, 25, "gold", "Master", "A real collection now.")
count(None, 100, "platinum", "Sage", "A hundred pieces of how the world fits together.")
count(None, 250, "mythril", "Archivist", "Few people know this much of the chart of nuclides.")
count(None, 500, "adamant", "Grand Alchemist", "Half a thousand. The shelf groans.")
count(None, 1000, "philosopher", "Philosopher's Stone", "Not gold from lead, but something better: a feel for how everything is built.")
count(None, 2000, "cosmos", "Cosmos in a Bottle", "More than half of everything there is to find here.")
count("particle", 6, "all_particles", "Particle Zoo", "Real physics knows many more particles than these.")
count("nucleus", 10, "nuc10", "Nuclear Novice", "The number of protons names the element.")
count("nucleus", 50, "nuc50", "Isotope Hunter", "Isotopes of one element differ only in neutrons.")
count("nucleus", 254, "nuc254", "Valley of Stability", "About 250 nuclides are stable. The rest decay sooner or later.")
count("nucleus", 1500, "nuc1500", "Chart Explorer", "Most known nuclei last less than an hour.")
count("atom", 10, "atom10", "Element Collector", "Ancient Greek thinkers proposed only four or five elements.")
count("atom", 26, "atom26", "Up to Iron", "Twenty-six, the atomic number of iron.")
count("atom", 50, "atom50", "Half a Century", "Fifty is the atomic number of tin, which has ten stable isotopes, more than any other.")
count("atom", 92, "atom92", "Natural Philosopher", "Uranium, element 92, is the heaviest found in any quantity in nature.")
count("atom", 118, "atom118", "The Whole Table", "Every element with a name.")
count("molecule", 1, "mol1", "First Bond", "A molecule is atoms sharing or trading electrons.")
count("molecule", 10, "mol10", "Chemist", "A few elements make an enormous number of compounds.")
count("molecule", 30, "mol30", "Master Chemist", "Millions of compounds are known.")
count("material", 1, "mat1", "Maker", "Materials are mixtures, not single molecules.")
count("material", 10, "mat10", "Artisan", "Whole ages of history are named after materials.")
count("material", 30, "mat30", "Master Artisan", "From sand and ore to the things a city is made of.")

# ---- Things that happen at the bench ----
G = "Experiments"
add(G, "gone", "Gone in Minutes", "Watch a lone neutron decay.", "Neutrons inside stable nuclei do not decay, which is why you are still here.")
add(G, "cold", "Cold Shoulder", "Try to fuse nuclei when it is far too cold.", "Even the Sun's core relies on quantum tunnelling to get past the repulsion.")
add(G, "patient", "The Long Wait", "Watch tritium decay.", "Tritium's steady glow lights some exit signs and watch dials.", secret=True)
add(G, "unreachable", "Reaching the Unreachable", "Watch a double beta decay.", "Some of these half-lives are many billions of times the age of the universe. Physicists catch them by watching huge numbers of atoms at once.")
add(G, "iron_wall", "The Iron Wall", "Try to fuse nuclei past the point where fusion pays.", "Iron-peak nuclei are the most tightly bound. Fusing anything heavier costs energy, so stars cannot go further.", secret=True)
