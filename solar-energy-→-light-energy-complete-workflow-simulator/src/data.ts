export interface EnergyStage {
  id: number;
  title: string;
  sub: string;
  description: string;
}

export interface EnergySource {
  id: string;
  name: string;
  iconName: string;
  description: string;
  efficiency: string;
  efficiencyVal: number;
  textColor: string;
  bgColor: string;
  borderColor: string;
  glowColor: string; // Tailwind glow hex/RGB
  gradient: string; // CSS inline gradient class
  stages: EnergyStage[];
  pros: string[];
  cons: string[];
}

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const ENERGY_SOURCES: EnergySource[] = [
  {
    id: "solar",
    name: "Solar Energy",
    iconName: "Sun",
    description: "Sunlight photons hit the solar cells, electrons are excited, DC electricity generated, converted to AC, then powers the bulb.",
    efficiency: "20% - 22%",
    efficiencyVal: 22,
    textColor: "text-amber-500 dark:text-amber-400",
    bgColor: "bg-amber-500/10 dark:bg-amber-500/20",
    borderColor: "border-amber-500/30 dark:border-amber-500/40",
    glowColor: "rgba(245, 158, 11, 0.8)",
    gradient: "from-amber-400 to-orange-500",
    stages: [
      { id: 1, title: "Celestial Sun", sub: "Photonic Fusion", description: "Deep within the Sun's core, nuclear fusion releases packets of energy called photons that travel through space at lightspeed." },
      { id: 2, title: "Atmosphere Penetration", sub: "Radiant Scattering", description: "Solar irradiance penetrates the atmosphere, getting filtered and scattered but retaining high radiant potential." },
      { id: 3, title: "Photovoltaic Panels", sub: "Cell Silicon Capture", description: "Photons strike the high-purity silicon layer of the PV panel, where they are absorbed by atomic grids." },
      { id: 4, title: "Electron Excitation", sub: "Quantum Charge Jump", description: "Raw photon energy knocks electrons free from silicon atomic bonds, pushing them from valence to conduction band." },
      { id: 5, title: "DC Current Pipeline", sub: "Copper Lead Flow", description: "Liberated charges stream unidirectionally through high-conductivity terminal circuits to create Direct Current." },
      { id: 6, title: "Micro-Inverter System", sub: "Transistor Polar Change", description: "Direct Current (DC) flows into a solid-state inverter, switching polarity 60 times a second to generate Alternating Current (AC)." },
      { id: 7, title: "AC Wave Transmission", sub: "Resonant Power Grid", description: "Stepped-up AC surges along local residential grid wires as a steady sinusoidal electrical wave." },
      { id: 8, title: "Light Output Emission", sub: "Visible Photon Radiation", description: "Current powers the bulb filament, driving carrier electrons down atomic states to emit endless photon beams." }
    ],
    pros: ["100% clean and renewable", "Zero greenhouse emissions", "Low sustained utility grid dependence"],
    cons: ["Sustained power ceases at nighttime", "Requires wide footprint for layout arrays", "Significant initial battery storage investment"]
  },
  {
    id: "wind",
    name: "Wind Energy",
    iconName: "Wind",
    description: "Moving air spins turbine blades, generator converts mechanical energy to electricity, which powers the bulb.",
    efficiency: "35% - 45%",
    efficiencyVal: 45,
    textColor: "text-cyan-500 dark:text-cyan-400",
    bgColor: "bg-cyan-500/10 dark:bg-cyan-500/20",
    borderColor: "border-cyan-500/30 dark:border-cyan-500/40",
    glowColor: "rgba(6, 182, 212, 0.8)",
    gradient: "from-cyan-400 to-blue-500",
    stages: [
      { id: 1, title: "Uneven Solar Heating", sub: "Thermal Gradient", description: "Solar radiation heats earth surfaces differentially, causing cold and warm air density variations." },
      { id: 2, title: "Kinetic Wind Current", sub: "Atmospheric Fluid Flow", description: "Pressure differences drive high-velocity kinetic wind masses crossing broad geographic regions." },
      { id: 3, title: "Turbine Blade Lift", sub: "Aerodynamic Drag", description: "The heavy fluid motion strikes curved turbine rotor blades, producing aerodynamic lift to spin the rotor." },
      { id: 4, title: "Rotor Shaft Drive", sub: "Mechanical Torque", description: "The heavy rotor transfer is channeled into mechanical rotational torque at high physical forces." },
      { id: 5, title: "Velocity Gearbox", sub: "Speed Multiplication", description: "A high-ratio mechanical gearbox accelerates slow rotor speeds over 100-fold to match grid alternator frequencies." },
      { id: 6, title: "Electromagnetic Induction", sub: "Stator Copper Flux", description: "High-speed copper coils spin through heavy magnetic fields, inducing a strong, steady alternating current." },
      { id: 7, title: "AC Transmission Line", sub: "Substation Modulation", description: "Generated current is stepped up and directed down regional distribution cables at safe transmission rates." },
      { id: 8, title: "Light Filament Radiance", sub: "Energized Lumen Glow", description: "Electricity completes paths in the bulb base, heating LED or filament nodes to emit radiant white photons." }
    ],
    pros: ["Extremely clean and fuel-free", "Highly scalable for regional grid power", "Extremely low sustained operational cost"],
    cons: ["Prone to weather intermittency", "Can disrupt local bird migration lines", "Slight auditory footprint for direct residents"]
  },
  {
    id: "hydro",
    name: "Hydroelectric Energy",
    iconName: "Droplet",
    description: "Falling water spins the turbine, generator converts mechanical energy to electricity, which powers the bulb.",
    efficiency: "80% - 90%",
    efficiencyVal: 85,
    textColor: "text-blue-500 dark:text-blue-400",
    bgColor: "bg-blue-500/10 dark:bg-blue-500/20",
    borderColor: "border-blue-500/30 dark:border-blue-500/40",
    glowColor: "rgba(59, 130, 246, 0.8)",
    gradient: "from-blue-400 to-indigo-600",
    stages: [
      { id: 1, title: "Condensation Lift", sub: "Hydrological Storage", description: "Atmospheric solar evaporation amasses potential gravitational water reserves stored high in elevated dams." },
      { id: 2, title: "Intake Penstock Gate", sub: "Pressure Hydrostatic", description: "High-pressure gates slide open, funneling metric tons of water down deep sloping pipes under extreme hydrostatic force." },
      { id: 3, title: "Water Jet Stream", sub: "Fluid Velocity Path", description: "Gravitational potential shifts to massive fluid kinetic velocity as pressurized columns accelerate downward." },
      { id: 4, title: "Impeller Spin Torque", sub: "Turbine Blade Inertia", description: "High-speed water columns slam into heavy turbine blades, transferring fluid momentum to extreme rotating shaft torque." },
      { id: 5, title: "Stator Core Induction", sub: "Magnetic Wave Flux", description: "The massive spinning shaft rotates electro-magnets inside stator copper coils, creating high electrical currents." },
      { id: 6, title: "Transformers Wave", sub: "Substation Drop-down", description: "Generated AC is stepped-up for frictionless regional transport, then stepped down safely for homes." },
      { id: 7, title: "Resonant Outlet Flow", sub: "Residential Sockets", description: "AC surges at sixty cycles per second directly through local home electrical panels." },
      { id: 8, title: "Powered Photons Glow", sub: "Active Bulb Ignition", description: "Current excites resistance filaments in the light bulb, activating rapid drop-down atomic energy states that unleash lumens." }
    ],
    pros: ["Highest thermodynamic conversion efficiency", "Provides exceptional dispatchable power on-demand", "Water reservoirs also serve as physical batteries"],
    cons: ["Constructing dams alters delicate downstream aquatic life", "Vulnerable to multi-year climate drought cycles", "High initial environmental layout capital"]
  },
  {
    id: "thermal",
    name: "Thermal Energy",
    iconName: "Flame",
    description: "Heat converts water to steam, steam spins turbine, generator produces electricity, then powers the bulb.",
    efficiency: "30% - 40%",
    efficiencyVal: 35,
    textColor: "text-red-500 dark:text-red-400",
    bgColor: "bg-red-500/10 dark:bg-red-500/20",
    borderColor: "border-red-500/30 dark:border-red-500/40",
    glowColor: "rgba(239, 68, 68, 0.8)",
    gradient: "from-rose-500 to-red-600",
    stages: [
      { id: 1, title: "Combustive Heat Oven", sub: "Chemical/Geothermal Vent", description: "Coal combustion, gas burning, or deep geothermal thermal heat vents release immense thermodynamic packets." },
      { id: 2, title: "Boiler Pipeline Loop", sub: "Liquid Phase Shift", description: "Intense heat is transferred to pressurized water pipes inside our boiler, turning liquid to high-pressure steam." },
      { id: 3, title: "Pressurized Steam Jet", sub: "Thermodynamic Expansion", description: "Superheated steam molecules compress and expand rapidly inside secure, high-pressure conduits." },
      { id: 4, title: "Impulse Blade Rotate", sub: "Steam Turbine Inertia", description: "Expanding dry steam bursts onto turbine blades, driving high-speed mechanical rotational torque." },
      { id: 5, title: "Dynamo Shaft Rotation", sub: "Rotary Alternator Drive", description: "The spinning mechanical rotor transfer shaft connects to a high-capacity electromagnetic generator." },
      { id: 6, title: "Coils Magnetic Flux", sub: "AC Induction Force", description: "Coils spin rapidly past heavy magnet poles, establishing AC current at standard grid frequencies." },
      { id: 7, title: "Condensing Phase Drop", sub: "Cooling Tower Recirc", description: "Extracted steam is cooled in towers back to liquid, recirculating to secure continuous steam cycles." },
      { id: 8, title: "Resistance Lumens Glow", sub: "Active Bulb Ignition", description: "Current flows into the filament, heating it beyond glowing thresholds to release intense visible white light." }
    ],
    pros: ["Supplies extremely reliable continuous baseload output", "Relatively small direct physical land footprint requirements", "Can utilize diverse geological fuels"],
    cons: ["Combustion releases carbon-dioxide greenhouse emissions", "Extremely dependent on non-renewable fossil commodities", "Consumes substantial cooling water metrics"]
  },
  {
    id: "nuclear",
    name: "Nuclear Energy",
    iconName: "Atom",
    description: "Nuclear fission produces heat, water turns to steam, steam spins turbine, generator produces electricity, then powers the bulb.",
    efficiency: "33% - 37%",
    efficiencyVal: 34,
    textColor: "text-emerald-500 dark:text-emerald-400",
    bgColor: "bg-emerald-500/10 dark:bg-emerald-500/20",
    borderColor: "border-emerald-500/30 dark:border-emerald-500/40",
    glowColor: "rgba(16, 185, 129, 0.8)",
    gradient: "from-emerald-400 to-teal-600",
    stages: [
      { id: 1, title: "Uranium Neutron Fission", sub: "Atomic Binding Break", description: "Uranium atoms absorb slow neutrons and split, releasing immense heat from strong atomic binding forces." },
      { id: 2, title: "Primary Reactor Loop", sub: "High Pressure Heat", description: "Superheated water inside the reactor core is pumped under immense pressure to prevent boiling." },
      { id: 3, title: "Steam Generator Exchange", sub: "Secondary Water Boil", description: "Hot core water loops pass heat through terminal pipes to boil secondary water pools into clean dry steam." },
      { id: 4, title: "Sinusoidal Expansion", sub: "Turbine Blade Speed", description: "Superheated steam jets expand past high-pressure turbine rotors, turning mechanical drives." },
      { id: 5, title: "Alternator Shaft Spin", sub: "Generator Torque", description: "The high momentum rotor spins an electromagnet core inside central copper stator grids." },
      { id: 6, title: "Coils Current Induction", sub: "Nuclear Power Grid AC", description: "Dynamic magnetic fields induce steady domestic-grade electric currents." },
      { id: 7, title: "Cooling Chamber Recirc", sub: "Condenser Drop-down", description: "Steam cooling loops condense vapor back into pure liquid, preserving resource metrics." },
      { id: 8, title: "Sustained Lumens Glow", sub: "Radiation Light Output", description: "AC voltage excites bulb terminals, propelling electrons to drop energy levels and emit bright white photons." }
    ],
    pros: ["Colossal energy density from minimal mass fuel", "Zero carbon emissions during reactor cycles", "Allows highly continuous baseload generation"],
    cons: ["Produces radioactive waste requiring long-term storage", "Extremely heavy upfront time and budget for plant setup", "Catastrophic damage risk if active structures decay"]
  },
  {
    id: "biomass",
    name: "Biomass Energy",
    iconName: "Leaf",
    description: "Biomass is burned to produce heat, heat turns water to steam, steam spins turbine, generator makes electricity, then powers the bulb.",
    efficiency: "20% - 25%",
    efficiencyVal: 22,
    textColor: "text-green-500 dark:text-green-400",
    bgColor: "bg-green-500/10 dark:bg-green-500/20",
    borderColor: "border-green-500/30 dark:border-green-500/40",
    glowColor: "rgba(34, 197, 94, 0.8)",
    gradient: "from-green-400 to-emerald-600",
    stages: [
      { id: 1, title: "Solar Photosynthesis", sub: "Plant Carbon Storage", description: "Organic plants convert solar packages into chemical energy bonds stored inside cellulose tissue." },
      { id: 2, title: "Feedstock Processing", sub: "Organic Crop Drying", description: "Agricultural residues or organic waste are dried, crushed, and pelletized into dense fuel metrics." },
      { id: 3, title: "Furnace Incineration", sub: "High Temp Combustion", description: "Biomass pellets burn inside furnaces, releasing stored organic carbon bonds as intense kinetic heat." },
      { id: 4, title: "Water Heat Boiler", sub: "Steam Vaporization", description: "Burning furnace heat boils water in copper pipelines, generating high-pressure steam." },
      { id: 5, title: "Steam Turbine Velocity", sub: "Shaft Angular Torque", description: "Pressurized steam rushes through turbine rotors, turning thermal expansions into high rotary speed." },
      { id: 6, title: "Magnetic Generator", sub: "Rotational Induction", description: "Generator copper cores spin inside heavy electromagnetic fields to produce raw alternating current." },
      { id: 7, title: "Home Distribution Grid", sub: "Stepped Transmission", description: "Utility transformers step down voltage to safe domestic metrics routed down residential grids." },
      { id: 8, title: "Active Lumens Glow", sub: "Filament Energy Discharge", description: "Sustained AC excites atomic elements, discharging a broad glowing halo of lumens." }
    ],
    pros: ["Utilizes organic solid wastes that would rot in landfills", "Carbon neutral over natural agricultural regrowth cycles", "Reliable fuel-based power dispatchable on-demand"],
    cons: ["Very low thermodynamic volumetric energy density", "Combustion releases soot and local smog particles", "Takes considerable land resources specifically for energy crops"]
  },
  {
    id: "chemical",
    name: "Chemical Energy",
    iconName: "Battery",
    description: "Chemical reaction in battery produces DC electricity, inverter converts to AC, then powers the bulb.",
    efficiency: "45% - 85%",
    efficiencyVal: 75,
    textColor: "text-purple-500 dark:text-purple-400",
    bgColor: "bg-purple-500/10 dark:bg-purple-500/20",
    borderColor: "border-purple-500/30 dark:border-purple-500/40",
    glowColor: "rgba(168, 85, 247, 0.8)",
    gradient: "from-purple-400 to-fuchsia-600",
    stages: [
      { id: 1, title: "Reagent Redox Potential", sub: "Ionic Gradient Pool", description: "Anode and cathode chemicals pool high differences in potential inside structured battery cells." },
      { id: 2, title: "Separator Ion Migration", sub: "Electrolyte Flow", description: "Closing the circuit drives acid/alkali ions through the internal separator membrane." },
      { id: 3, title: "Terminal Lead Release", sub: "Free Electron Discharge", description: "Electrochemical reactions release electrons at terminal leads, creating DC current flow." },
      { id: 4, title: "DC Connector Wave", sub: "Lead Current Pipeline", description: "Direct Current flows along heavy insulated cables toward inversion hubs." },
      { id: 5, title: "Transistor Inverter", sub: "Solid-state Inversion", description: "Bipolar transistors alternate polarity rapidly to output Alternating Current." },
      { id: 6, title: "AC Resonant Wave", sub: "Protected Domestic Line", description: "Structured AC waves sweep along wall circuits, maintaining electrical current requirements." },
      { id: 7, title: "LED Driver Regulator", sub: "Linear Current Control", description: "Capacitors and rectifiers in the bulb adapt high voltage to a safe, constant current." },
      { id: 8, title: "Visible Light Output", sub: "Resistant Photon Release", description: "Constant current pushes electrons across the emitter diodes, launching beautiful photons." }
    ],
    pros: ["Extremely convenient, quiet, and fully mobile", "Excellent instantaneous power response", "Near-perfect conversion at small scale with zero gears"],
    cons: ["Limited cycle life before chemical reagents decay", "Substantial costs for specialized heavy rare-earth metals", "Poses environmental toxic waste recycling hazards"]
  },
  {
    id: "mechanical",
    name: "Mechanical Energy",
    iconName: "Cog",
    description: "Manual force turns dynamo, generator produces electricity, which is transmitted to power the bulb.",
    efficiency: "50% - 70%",
    efficiencyVal: 60,
    textColor: "text-yellow-500 dark:text-yellow-400",
    bgColor: "bg-yellow-500/10 dark:bg-yellow-500/20",
    borderColor: "border-yellow-500/30 dark:border-yellow-500/40",
    glowColor: "rgba(234, 179, 8, 0.8)",
    gradient: "from-yellow-400 to-amber-600",
    stages: [
      { id: 1, title: "Physical Muscle Force", sub: "Manual Torque Input", description: "Human mechanical work, hand cranks, wind-up springs, or heavy pendulums apply kinetic movement." },
      { id: 2, title: "Gearing Teeth Mesh", sub: "Velocity Multiplication", description: "Interlocking gear wheels multiply slow mechanical speeds into rapid rotational speeds." },
      { id: 3, title: "Dynamo Shaft Rotations", sub: "Armature Coils Torque", description: "The dynamic mechanical gear shaft rotates armature loops inside high-strength magnets." },
      { id: 4, title: "Commutator Smoothing", sub: "Smoothed Wave Output", description: "Commutator brushes collect electrical potential, converting rotary friction into raw Direct Current." },
      { id: 5, title: "Transistor Converter", sub: "DC to AC Modulation", description: "DC flows into solid-state converters to alternate polarity to match alternating grid requirements." },
      { id: 6, title: "House Line Transmission", sub: "Domestic Grid Cable", description: "Current is routed down residential wiring loops to deliver physical forces directly to devices." },
      { id: 7, title: "Bulb Base Filter", sub: "Luminous Driver Regulation", description: "Filtered capacitors clean up varying electric currents to prevent filament flicker." },
      { id: 8, title: "Sustained Photon Glow", sub: "Active Lumen Radiation", description: "Regulated potential excites resistive filaments, launching standard photons." }
    ],
    pros: ["Works perfectly and completely independent of utility power grid", "Instant conversion response with basic physical components", "Extremely robust and mechanically simple construction"],
    cons: ["Requires continuous manual input or physical kinetic forces", "High physical wear and tear on physical rotating gear meshes", "Difficult to scale up to massive utility grid levels"]
  },
  {
    id: "electrical",
    name: "Electrical Energy",
    iconName: "Plug",
    description: "Electricity from the grid is stepped down, distributed through circuits, and powers the bulb.",
    efficiency: "95% - 98%",
    efficiencyVal: 97,
    textColor: "text-pink-500 dark:text-pink-400",
    bgColor: "bg-pink-500/10 dark:bg-pink-500/20",
    borderColor: "border-pink-500/30 dark:border-pink-500/40",
    glowColor: "rgba(236, 72, 153, 0.8)",
    gradient: "from-pink-400 to-rose-600",
    stages: [
      { id: 1, title: "Utility Generator Station", sub: "Primary Energy Pool", description: "Industrial regional plants supply continuous gigawatts of raw electrical potential." },
      { id: 2, title: "Substation Step-up", sub: "Voltage Expansion Loop", description: "Heavy copper transformers step up current to high voltages to minimize friction loss over long transits." },
      { id: 3, title: "High-Voltage Transit", sub: "Regional Grid Lines", description: "Massive regional cables suspended across high-steel towers carry energy across grids." },
      { id: 4, title: "Step-down Transformer", sub: "Domestic Safety Lock", description: "Neighborhood transformers step high potential down to safe household limits." },
      { id: 5, title: "Circuit Breaker Board", sub: "Residential Switchboard", description: "Stepped-down current distributes safely to localized household circuits." },
      { id: 6, title: "Wall Sockets Terminal", sub: "Device Link Connector", description: "Unused potential sits behind wall outlets, ready to drive active devices." },
      { id: 7, title: "Bulb Base Regulator", sub: "Regulated Driver Circuit", description: "Current flows into the socket base, where filters deliver constant electrical flow." },
      { id: 8, title: "Visible Photon Discharge", sub: "Luminous Lumens Glow", description: "Electrons heat filament elements, launching persistent photon streams." }
    ],
    pros: ["Virtually zero local loss before final light conversion", "Near-instantaneous transport of high-capacity currents", "Extremely silent, clean, and safe at the usage location"],
    cons: ["High loss percentages during regional long-distance transit", "Difficult to store bulk power without chemical batteries", "Poses major short-circuit and fire hazards in housing"]
  }
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    question: "Which energy source achieves the highest practical efficiency during conversion directly into electricity?",
    options: ["Solar Energy", "Nuclear Energy", "Electrical Transmission", "Wind Energy"],
    correctIndex: 2,
    explanation: "Existing Electrical Energy requires virtually no transformation, transmitting along copper conductors at 95% - 98% efficiency with minimal intermediate conversion losses."
  },
  {
    id: 2,
    question: "In standard Solar Photovoltaic (PV) cells, what particle is knocked free from silicon atoms to make electricity?",
    options: ["Protons", "Electrons", "Neutrons", "Positrons"],
    correctIndex: 1,
    explanation: "When sunlight photons hit silicon cells, they transfer energy to knock electrons loose, initiating the flow of Direct Current (DC)."
  },
  {
    id: 3,
    question: "What intermediate form of storage or movement is utilized in Hydroelectric, Nuclear, and Biomass systems to turn generators?",
    options: ["Chemical acid storage", "Piezoelectric crystal force", "Rotational mechanical torque of turbines", "Solar radiant cells"],
    correctIndex: 2,
    explanation: "All these thermal and kinetic systems convert stored potential, heat, or fluid motion into the rotational mechanical energy of turbine shafts to spin electromagnets inside generators."
  },
  {
    id: 4,
    question: "A battery transfers stored chemical energy into electrical current. What type of reaction makes this possible?",
    options: ["Electrochemical Redox (Reduction-Oxidation)", "Nuclear Fusion", "Rotational Frictional Friction", "Thermophilic Bio-fermentation"],
    correctIndex: 0,
    explanation: "Redox reactions allow oxidation (releasing electrons at the anode) and reduction (collecting electrons at the cathode) to sustain electric current flow."
  },
  {
    id: 5,
    question: "Which of the following is considered a primary drawback of Wind and Solar renewable energy forms?",
    options: ["Highly lethal greenhouse release", "Intermittency (nighttime or calm wind)", "Low global resource supply", "High storage battery radioactive hazard"],
    correctIndex: 1,
    explanation: "Solar and wind energy are intermittent resources; they rely on sunlight and wind patterns, making storage systems or back-up source grids essential."
  }
];
