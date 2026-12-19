/* Table of Information data: constants, rotational inertia, prefixes. */

const CONST = [
  ["Rest mass of the electron", "m_e=9.11\\times10^{-31}\\ \\mathrm{kg}"],
  ["Rest energy of the electron", "m_ec^2=0.511\\ \\mathrm{MeV}"],
  ["Rest mass of the proton", "m_p=1.67\\times10^{-27}\\ \\mathrm{kg}"],
  ["Magnitude of the electron charge", "e=1.60\\times10^{-19}\\ \\mathrm{C}"],
  ["Avogadro's number", "N_A=6.02\\times10^{23}\\ \\mathrm{mol^{-1}}"],
  ["Universal gas constant", "R=8.31\\ \\mathrm{J/(mol\\cdot K)}"],
  ["Boltzmann's constant", "k=1.38\\times10^{-23}\\ \\mathrm{J/K}"],
  ["Speed of light", "c=3.00\\times10^{8}\\ \\mathrm{m/s}"],
  ["Planck's constant", "h=6.63\\times10^{-34}\\ \\mathrm{J\\cdot s}=4.14\\times10^{-15}\\ \\mathrm{eV\\cdot s}"],
  ["", "\\hbar=h/2\\pi,\\qquad hc=1240\\ \\mathrm{eV\\cdot nm}"],
  ["Vacuum permittivity", "\\varepsilon_0=8.85\\times10^{-12}\\ \\mathrm{C^2/(N\\cdot m^2)}"],
  ["Vacuum permeability", "\\mu_0=4\\pi\\times10^{-7}\\ \\mathrm{T\\cdot m/A}"],
  ["Universal gravitational constant", "G=6.67\\times10^{-11}\\ \\mathrm{m^3/(kg\\cdot s^2)}"],
  ["Acceleration due to gravity", "g=9.80\\ \\mathrm{m/s^2}"],
  ["Bohr radius", "a_0=5.29\\times10^{-11}\\ \\mathrm{m}"],
  ["Bohr magneton", "\\mu_B=9.27\\times10^{-24}\\ \\mathrm{J/T}"],
  ["Stefan–Boltzmann constant", "\\sigma=5.67\\times10^{-8}\\ \\mathrm{W/(m^2\\cdot K^4)}"],
  ["1 atmosphere", "1\\ \\mathrm{atm}=1.0\\times10^{5}\\ \\mathrm{N/m^2}"],
  ["1 electron volt", "1\\ \\mathrm{eV}=1.60\\times10^{-19}\\ \\mathrm{J}"],
  ["1 atomic mass unit", "1\\ \\mathrm{u}=1.66\\times10^{-27}\\ \\mathrm{kg}=931.5\\ \\mathrm{MeV}/c^2"],
];
const INERTIA = [
  ["Rod (about its center)", "\\tfrac{1}{12}M\\ell^2"],
  ["Disk (about its axis)", "\\tfrac12MR^2"],
  ["Sphere (about a diameter)", "\\tfrac25MR^2"],
];
const PREFIX = "f=10^{-15},\\ p=10^{-12},\\ n=10^{-9},\\ \\mu=10^{-6},\\ m=10^{-3},\\ k=10^{3},\\ M=10^{6},\\ G=10^{9}";

let run = null, // joriy test (G.timedTest, app.js)
  keyHandler = null;
