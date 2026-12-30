// Chapter lists. CBSE follows the NCERT books in use for 2026-27.
// State Board follows the Tamil Nadu (Samacheer Kalvi) books.
// Each course is a list of groups: [group name, [chapters], continueNumbering?]
const one = (...ch) => [["", ch]];

window.CHAPTERS = {
  "cbse-1-maths": one("Finding the Furry Cat!", "What is Long? What is Round?", "Mango Treat", "Making 10", "How Many?", "Vegetable Farm", "Lina's Family", "Fun with Numbers", "Utsav", "How do I Spend my Day?", "How Many Times?", "How Much Can We Spend?", "So Many Toys"),
  "cbse-1-science": one("My Family and Me", "My Body and Senses", "Plants Around Me", "Animals Around Me", "Food, Water and Air", "Keeping Clean and Safe"),
  "cbse-2-maths": one("A Day at the Beach", "Shapes Around Us", "Fun with Numbers", "Shadow Story (Togalu)", "Playing with Lines", "Decoration for Festival", "Rani's Gift", "Grouping and Sharing", "Which Season is it?", "Fun at the Fair", "Data Handling"),
  "cbse-2-science": one("My Body and Good Health", "Plants Around Us", "Animals and their Homes", "Food We Eat", "Air, Water and Weather", "Staying Safe"),
  "cbse-3-maths": one("What's in a Name?", "Toy Joy", "Double Century", "Vacation with My Nani Maa", "Fun with Shapes", "House of Hundreds – I", "Raksha Bandhan", "Fair Share", "House of Hundreds – II", "Fun at Class Party!", "Filling and Lifting", "Give and Take", "Time Goes On", "The Surajkund Fair"),
  "cbse-3-science": one("Family and Friends", "Going to the Mela", "Celebrating Festivals", "Getting to Know Plants", "Plants and Animals Live Together", "Living in Harmony", "Water – A Precious Gift", "Food We Eat", "Staying Healthy and Happy", "This World of Things", "Making Things", "Taking Charge of Waste"),
  "cbse-4-maths": one("Shapes Around Us", "Hide and Seek", "Pattern Around Us", "Thousands Around Us", "Sharing and Measuring", "Measuring Length", "The Cleanest Village", "Weigh it, Pour it", "Equal Groups", "Elephants, Tigers, and Leopards", "Fun with Symmetry", "Ticking Clocks and Turning Calendar", "The Transport Museum", "Data Handling"),
  "cbse-4-science": one("Living Together", "Exploring Our Neighbourhood", "Nature Trail", "Growing up with Nature", "Food for Health", "Happy and Healthy Living", "How Things Work", "How Things are Made", "Different Lands, Different Lives", "Our Sky"),
  "cbse-5-maths": one("We the Travellers – I", "Fractions", "Angles as Turns", "We the Travellers – II", "Far and Near", "The Dairy Farm", "Shapes and Patterns", "Weight and Capacity", "Coconut Farm", "Symmetrical Designs", "Grandmother's Quilt", "Racing Seconds", "Animal Jumps", "Maps and Locations", "Data Through Pictures"),
  "cbse-5-science": one("Water – The Essence of Life", "Journey of a River", "The Mystery of Food", "Our School – A Happy Place", "Our Vibrant Country", "Some Unique Places", "Energy – How Things Work", "Clothes – How Things are Made", "Rhythms of Nature", "Earth – Our Shared Home"),
  "cbse-6-maths": one("Patterns in Mathematics", "Lines and Angles", "Number Play", "Data Handling and Presentation", "Prime Time", "Perimeter and Area", "Fractions", "Playing with Constructions", "Symmetry", "The Other Side of Zero"),
  "cbse-6-science": one("The Wonderful World of Science", "Diversity in the Living World", "Mindful Eating: A Path to a Healthy Body", "Exploring Magnets", "Measurement of Length and Motion", "Materials Around Us", "Temperature and its Measurement", "A Journey through States of Water", "Methods of Separation in Everyday Life", "Living Creatures: Exploring their Characteristics", "Nature's Treasures", "Beyond Earth"),
  "cbse-7-maths": [
    ["Part 1", ["Large Numbers Around Us", "Arithmetic Expressions", "A Peek Beyond the Point", "Expressions using Letter-Numbers", "Parallel and Intersecting Lines", "Number Play", "A Tale of Three Intersecting Lines", "Working with Fractions"]],
    ["Part 2", ["Geometric Twins", "Operations with Integers", "Finding Common Ground", "Another Peek Beyond the Point", "Connecting the Dots", "Constructions and Tilings", "Finding the Unknown"]]],
  "cbse-7-science": one("The Ever-Evolving World of Science", "Exploring Substances: Acidic, Basic, and Neutral", "Electricity: Circuits and their Components", "The World of Metals and Non-metals", "Changes Around Us: Physical and Chemical", "Adolescence: A Stage of Growth and Change", "Heat Transfer in Nature", "Measurement of Time and Motion", "Life Processes in Animals", "Life Processes in Plants", "Light: Shadows and Reflections", "Earth, Moon, and the Sun"),
  "cbse-8-maths": [
    ["Part 1", ["A Square and A Cube", "Power Play", "A Story of Numbers", "Quadrilaterals", "Number Play", "We Distribute, Yet Things Multiply", "Proportional Reasoning – 1"]],
    ["Part 2", ["Fractions in Disguise", "The Baudhayana–Pythagoras Theorem", "Proportional Reasoning – 2", "Exploring Some Geometric Themes", "Tales by Dots and Lines", "Algebra Play", "Area"]]],
  "cbse-8-science": one("Exploring the Investigative World of Science", "The Invisible Living World: Beyond Our Naked Eye", "Health: The Ultimate Treasure", "Electricity: Magnetic and Heating Effects", "Exploring Forces", "Pressure, Winds, Storms, and Cyclones", "Particulate Nature of Matter", "Nature of Matter: Elements, Compounds, and Mixtures", "The Amazing World of Solutes, Solvents, and Solutions", "Light: Mirrors and Lenses", "Keeping Time with the Skies", "How Nature Works in Harmony", "Our Home: Earth, a Unique Life Sustaining Planet"),
  "cbse-9-maths": [
    ["Part 1", ["Orienting Yourself: The Use of Coordinates", "Introduction to Linear Polynomials", "The World of Numbers", "Exploring Algebraic Identities", "I'm Up and Down, and Round and Round", "Measuring Space: Perimeter and Area", "The Mathematics of Maybe: Introduction to Probability", "Predicting What Comes Next: Exploring Sequences and Progressions"]],
    ["Part 2", ["Propositions and their Converses", "How Quantities Combine: Understanding Data", "The World of Algorithms", "Quadrilaterals", "Two Variables, One Line", "Math of Space: Surface Area and Volume"], true]],
  "cbse-9-science": one("Exploration: Entering the World of Secondary Science", "Cell: The Building Block of Life", "Tissues in Action", "Describing Motion Around Us", "Exploring Mixtures and their Separation", "How Forces Affect Motion", "Work, Energy, and Simple Machines", "Journey Inside the Atom", "Atomic Foundations of Matter", "Sound Waves: Characteristics and Applications", "Reproduction: How Life Continues", "Patterns in Life: Diversity and Classification", "Earth as a System: Energy, Matter, and Life"),
  "cbse-10-maths": one("Real Numbers", "Polynomials", "Pair of Linear Equations in Two Variables", "Quadratic Equations", "Arithmetic Progressions", "Triangles", "Coordinate Geometry", "Introduction to Trigonometry", "Some Applications of Trigonometry", "Circles", "Areas Related to Circles", "Surface Areas and Volumes", "Statistics", "Probability"),
  "cbse-10-science": one("Chemical Reactions and Equations", "Acids, Bases and Salts", "Metals and Non-metals", "Carbon and its Compounds", "Life Processes", "Control and Coordination", "How do Organisms Reproduce?", "Heredity", "Light – Reflection and Refraction", "The Human Eye and the Colourful World", "Electricity", "Magnetic Effects of Electric Current", "Our Environment"),
  "cbse-11-maths": one("Sets", "Relations and Functions", "Trigonometric Functions", "Complex Numbers and Quadratic Equations", "Linear Inequalities", "Permutations and Combinations", "Binomial Theorem", "Sequences and Series", "Straight Lines", "Conic Sections", "Introduction to Three Dimensional Geometry", "Limits and Derivatives", "Statistics", "Probability"),
  "cbse-11-science": [
    ["Physics", ["Units and Measurements", "Motion in a Straight Line", "Motion in a Plane", "Laws of Motion", "Work, Energy and Power", "System of Particles and Rotational Motion", "Gravitation", "Mechanical Properties of Solids", "Mechanical Properties of Fluids", "Thermal Properties of Matter", "Thermodynamics", "Kinetic Theory", "Oscillations", "Waves"]],
    ["Chemistry", ["Some Basic Concepts of Chemistry", "Structure of Atom", "Classification of Elements and Periodicity in Properties", "Chemical Bonding and Molecular Structure", "Thermodynamics", "Equilibrium", "Redox Reactions", "Organic Chemistry – Some Basic Principles and Techniques", "Hydrocarbons"]],
    ["Biology", ["The Living World", "Biological Classification", "Plant Kingdom", "Animal Kingdom", "Morphology of Flowering Plants", "Anatomy of Flowering Plants", "Structural Organisation in Animals", "Cell: The Unit of Life", "Biomolecules", "Cell Cycle and Cell Division", "Photosynthesis in Higher Plants", "Respiration in Plants", "Plant Growth and Development", "Breathing and Exchange of Gases", "Body Fluids and Circulation", "Excretory Products and their Elimination", "Locomotion and Movement", "Neural Control and Coordination", "Chemical Coordination and Integration"]]],
  "cbse-12-maths": one("Relations and Functions", "Inverse Trigonometric Functions", "Matrices", "Determinants", "Continuity and Differentiability", "Application of Derivatives", "Integrals", "Application of Integrals", "Differential Equations", "Vector Algebra", "Three Dimensional Geometry", "Linear Programming", "Probability"),
  "cbse-12-science": [
    ["Physics", ["Electric Charges and Fields", "Electrostatic Potential and Capacitance", "Current Electricity", "Moving Charges and Magnetism", "Magnetism and Matter", "Electromagnetic Induction", "Alternating Current", "Electromagnetic Waves", "Ray Optics and Optical Instruments", "Wave Optics", "Dual Nature of Radiation and Matter", "Atoms", "Nuclei", "Semiconductor Electronics: Materials, Devices and Simple Circuits"]],
    ["Chemistry", ["Solutions", "Electrochemistry", "Chemical Kinetics", "The d- and f-Block Elements", "Coordination Compounds", "Haloalkanes and Haloarenes", "Alcohols, Phenols and Ethers", "Aldehydes, Ketones and Carboxylic Acids", "Amines", "Biomolecules"]],
    ["Biology", ["Sexual Reproduction in Flowering Plants", "Human Reproduction", "Reproductive Health", "Principles of Inheritance and Variation", "Molecular Basis of Inheritance", "Evolution", "Human Health and Disease", "Microbes in Human Welfare", "Biotechnology: Principles and Processes", "Biotechnology and its Applications", "Organisms and Populations", "Ecosystem", "Biodiversity and Conservation"]]],

  "tn-1-maths": one("Geometry", "Numbers", "Patterns", "Measurements", "Time", "Information Processing"),
  "tn-1-science": [["Term 1", ["My World", "Animals Around Me", "My Health", "Nature's Gifts"]]],
  "tn-2-maths": one("Geometry", "Numbers", "Patterns", "Measurements", "Time", "Information Processing"),
  "tn-2-science": [["Term 1", ["My Family and Friends", "Senses and Safety", "Wonders of Nature", "Animals Around Us"]]],
  "tn-3-maths": one("Geometry", "Numbers", "Patterns", "Measurements", "Time", "Information Processing"),
  "tn-3-science": [["Term 1", ["Body Movements", "Be Safe", "Amazing Insects!"]]],
  "tn-4-maths": [
    ["Term 1", ["Geometry", "Numbers", "Patterns", "Measurements", "Time", "Information Processing"]],
    ["Term 2", ["Geometry", "Numbers", "Patterns", "Measurements", "Time", "Fractions", "Information Processing"]],
    ["Term 3", ["Geometry", "Numbers", "Measurements", "Time", "Money", "Fractions"]]],
  "tn-4-science": [
    ["Term 1", ["My Body", "Matter and Materials", "Work and Energy", "Science in Everyday Life"]],
    ["Term 2", ["Food", "Water", "Plants"]],
    ["Term 3", ["Green Environment", "Life of Animals", "Air We Breathe"]]],
  "tn-5-maths": [
    ["Term 1", ["Geometry", "Numbers", "Patterns", "Measurements", "Time", "Information Processing"]],
    ["Term 2", ["Geometry", "Numbers", "Patterns", "Measurements", "Interconcept", "Information Processing"]],
    ["Term 3", ["Geometry", "Numbers", "Measurements", "Algebra", "Money", "Fractions", "Information Processing"]]],
  "tn-5-science": [
    ["Term 1", ["Organ Systems", "Matter and Materials", "Energy", "Science in Everyday Life"]],
    ["Term 2", ["Food", "Water", "Plants"]],
    ["Term 3", ["Our Environment", "Animals", "Air"]]],
  "tn-6-maths": [
    ["Term 1", ["Numbers", "Introduction to Algebra", "Ratio and Proportion", "Geometry", "Statistics", "Information Processing"]],
    ["Term 2", ["Numbers", "Measurements", "Bill, Profit and Loss", "Geometry", "Information Processing"]],
    ["Term 3", ["Fractions", "Integers", "Perimeter and Area", "Symmetry", "Information Processing"]]],
  "tn-6-science": [
    ["Term 1", ["Measurements", "Force and Motion", "Matter Around Us", "The World of Plants", "The World of Animals", "Health and Hygiene", "Computer – An Introduction"]],
    ["Term 2", ["Heat", "Electricity", "Changes Around Us", "Air", "The Cell", "Human Organ Systems", "Parts of Computer"]],
    ["Term 3", ["Magnetism", "Water", "Chemistry in Everyday Life", "Our Environment", "Plants in Daily Life", "Hardware and Software"]]],
  "tn-7-maths": [
    ["Term 1", ["Number System", "Measurements", "Algebra", "Direct and Inverse Proportion", "Geometry", "Information Processing"]],
    ["Term 2", ["Number System", "Measurements", "Algebra", "Geometry", "Information Processing"]],
    ["Term 3", ["Number System", "Percentage and Simple Interest", "Algebra", "Geometry", "Statistics", "Information Processing"]]],
  "tn-7-science": [
    ["Term 1", ["Measurement", "Force and Motion", "Matter Around Us", "Atomic Structure", "Reproduction and Modification in Plants", "Health and Hygiene", "Visual Communication"]],
    ["Term 2", ["Heat and Temperature", "Electricity", "Changes Around Us", "Cell Biology", "Basis of Classification", "Digital Painting"]],
    ["Term 3", ["Light", "Universe and Space", "Polymer Chemistry", "Chemistry in Daily Life", "Animals in Daily Life", "Visual Communication"]]],
  "tn-8-maths": one("Numbers", "Measurements", "Algebra", "Life Mathematics", "Geometry", "Statistics", "Information Processing"),
  "tn-8-science": one("Measurement", "Force and Pressure", "Light", "Heat", "Electricity", "Sound", "Magnetism", "Universe and Space Science", "Matter Around Us", "Changes Around Us", "Air", "Atomic Structure", "Water", "Acids and Bases", "Chemistry in Everyday Life", "Microorganisms", "Plant Kingdom", "Organisation of Life", "Movements in Animals", "Reaching the Age of Adolescence", "Crop Production and Management", "Conservation of Plants and Animals", "Libre Office Calc"),
  "tn-9-maths": one("Set Language", "Real Numbers", "Algebra", "Geometry", "Coordinate Geometry", "Trigonometry", "Mensuration", "Statistics", "Probability"),
  "tn-9-science": one("Measurement", "Motion", "Fluids", "Electric Charge and Electric Current", "Magnetism and Electromagnetism", "Light", "Heat", "Sound", "Universe", "Matter Around Us", "Atomic Structure", "Periodic Classification of Elements", "Chemical Bonding", "Acids, Bases and Salts", "Carbon and its Compounds", "Applied Chemistry", "Animal Kingdom", "Organisation of Tissues", "Plant Physiology", "Organ Systems in Animals", "Nutrition and Health", "World of Microbes", "Economic Biology", "Environmental Science", "LibreOffice Impress"),
  "tn-10-maths": one("Relations and Functions", "Numbers and Sequences", "Algebra", "Geometry", "Coordinate Geometry", "Trigonometry", "Mensuration", "Statistics and Probability"),
  "tn-10-science": one("Laws of Motion", "Optics", "Thermal Physics", "Electricity", "Acoustics", "Nuclear Physics", "Atoms and Molecules", "Periodic Classification of Elements", "Solutions", "Types of Chemical Reactions", "Carbon and its Compounds", "Plant Anatomy and Plant Physiology", "Structural Organisation of Animals", "Transportation in Plants and Circulation in Animals", "Nervous System", "Plant and Animal Hormones", "Reproduction in Plants and Animals", "Genetics", "Origin and Evolution of Life", "Breeding and Biotechnology", "Health and Diseases", "Environmental Management", "Visual Communication"),
  "tn-11-maths": [
    ["Volume 1", ["Sets, Relations and Functions", "Basic Algebra", "Trigonometry", "Combinatorics and Mathematical Induction", "Binomial Theorem, Sequences and Series", "Two Dimensional Analytical Geometry"]],
    ["Volume 2", ["Matrices and Determinants", "Vector Algebra", "Differential Calculus – Limits and Continuity", "Differential Calculus – Differentiability and Methods of Differentiation", "Integral Calculus", "Introduction to Probability Theory"], true]],
  "tn-11-science": [
    ["Physics", ["Nature of Physical World and Measurement", "Kinematics", "Laws of Motion", "Work, Energy and Power", "Motion of System of Particles and Rigid Bodies", "Gravitation", "Properties of Matter", "Heat and Thermodynamics", "Kinetic Theory of Gases", "Oscillations", "Waves"]],
    ["Chemistry", ["Basic Concepts of Chemistry and Chemical Calculations", "Quantum Mechanical Model of Atom", "Periodic Classification of Elements", "Hydrogen", "Alkali and Alkaline Earth Metals", "Gaseous State", "Thermodynamics", "Physical and Chemical Equilibrium", "Solutions", "Chemical Bonding", "Fundamentals of Organic Chemistry", "Basic Concepts of Organic Reactions", "Hydrocarbons", "Haloalkanes and Haloarenes", "Environmental Chemistry"]],
    ["Botany", ["Living World", "Plant Kingdom", "Vegetative Morphology", "Reproductive Morphology", "Taxonomy and Systematic Botany", "Cell: The Unit of Life", "Cell Cycle", "Biomolecules", "Tissue and Tissue System", "Secondary Growth", "Transport in Plants", "Mineral Nutrition", "Photosynthesis", "Respiration", "Plant Growth and Development"]],
    ["Zoology", ["The Living World", "Kingdom Animalia", "Tissue Level of Organisation", "Organ and Organ Systems in Animals", "Digestion and Absorption", "Respiration", "Body Fluids and Circulation", "Excretion", "Locomotion and Movement", "Neural Control and Coordination", "Chemical Coordination and Integration", "Trends in Economic Zoology"]]],
  "tn-12-maths": [
    ["Volume 1", ["Applications of Matrices and Determinants", "Complex Numbers", "Theory of Equations", "Inverse Trigonometric Functions", "Two Dimensional Analytical Geometry – II", "Applications of Vector Algebra"]],
    ["Volume 2", ["Applications of Differential Calculus", "Differentials and Partial Derivatives", "Applications of Integration", "Ordinary Differential Equations", "Probability Distributions", "Discrete Mathematics"], true]],
  "tn-12-science": [
    ["Physics", ["Electrostatics", "Current Electricity", "Magnetism and Magnetic Effects of Electric Current", "Electromagnetic Induction and Alternating Current", "Electromagnetic Waves", "Ray Optics", "Wave Optics", "Dual Nature of Radiation and Matter", "Atomic and Nuclear Physics", "Electronics and Communication", "Recent Developments in Physics"]],
    ["Chemistry", ["Metallurgy", "p-Block Elements – I", "p-Block Elements – II", "Transition and Inner Transition Elements", "Coordination Chemistry", "Solid State", "Chemical Kinetics", "Ionic Equilibrium", "Electro Chemistry", "Surface Chemistry", "Hydroxy Compounds and Ethers", "Carbonyl Compounds and Carboxylic Acids", "Organic Nitrogen Compounds", "Biomolecules", "Chemistry in Everyday Life"]],
    ["Botany", ["Asexual and Sexual Reproduction in Plants", "Classical Genetics", "Chromosomal Basis of Inheritance", "Principles and Processes of Biotechnology", "Plant Tissue Culture", "Principles of Ecology", "Ecosystem", "Environmental Issues", "Plant Breeding", "Economically Useful Plants and Entrepreneurial Botany"]],
    ["Zoology", ["Reproduction in Organisms", "Human Reproduction", "Reproductive Health", "Principles of Inheritance and Variation", "Molecular Genetics", "Evolution", "Human Health and Diseases", "Immunology", "Microbes in Human Welfare", "Applications of Biotechnology", "Organisms and Populations", "Biodiversity and its Conservation", "Environmental Issues"]]],
};

// Shown to the admin only, above the chapter list.
window.COURSE_NOTES = {
  "cbse-1-science": "NCERT has no science book for this class, so these are general topics. Rename or replace them to match your lessons.",
  "cbse-2-science": "NCERT has no science book for this class, so these are general topics. Rename or replace them to match your lessons.",
  "tn-1-maths": "This class has a new State Board book for 2026-27. These are the usual maths topics, not the new chapter names, so please check them against the book.",
  "tn-2-maths": "This class has a new State Board book for 2026-27. These are the usual maths topics, not the new chapter names, so please check them against the book.",
  "tn-3-maths": "This class has a new State Board book for 2026-27. These are the usual maths topics, not the new chapter names, so please check them against the book.",
  "tn-1-science": "Only Term 1 of the new 2026-27 book is listed. Add the Term 2 and Term 3 chapters below.",
  "tn-2-science": "Only Term 1 of the new 2026-27 book is listed. Add the Term 2 and Term 3 chapters below.",
  "tn-3-science": "Only Term 1 of the new 2026-27 book is listed. Add the Term 2 and Term 3 chapters below.",
};
