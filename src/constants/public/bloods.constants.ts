import type {
  BankView,
  BloodGroup,
  BloodService,
  // BloodTab,
  CampView,
  HospitalBloodBank,
  SwitchOption,
} from "../../types/type/public/Blood.type"

// Put the photos in /public/images/blood/ (donors.jpeg, camps.jpeg, blood-banks.jpeg).
// If a photo is missing, the card shows a droplet icon instead.
// Links go to the future Blood page, which will open the matching tab.
export const bloodServices: BloodService[] = [
  {
    id: "donors",
    title: "Blood donors",
    description:
      "Find registered donors by blood group and reach out quickly when someone needs blood.",
    highlight: "Verified donors",
    image: "/images/blood/donors.jpeg",
    path: "/blood?tab=donors",
    buttonLabel: "Find a donor",
  },
  {
    id: "camps",
    title: "Upcoming blood camps",
    description:
      "Join a donation camp near you and help save lives. See dates, venues and timings.",
    highlight: "Donation camps near you",
    image: "/images/blood/camps.jpeg",
    path: "/blood?tab=camps",
    buttonLabel: "See all camps",
  },
  {
    id: "blood-banks",
    title: "Blood banks",
    description:
      "Check blood availability at blood banks near you before you travel.",
    highlight: "Live blood stock",
    image: "/images/blood/blood-banks.jpeg",
    path: "/blood?tab=blood-banks",
    buttonLabel: "View blood banks",
  },
]


// export const bloodTabs: SwitchOption<BloodTab>[] = [
//   { id: "camps", label: "Blood camps" },
//   { id: "donors", label: "Donors" },
//   { id: "blood-banks", label: "Blood banks" },
// ]

export const campViews: SwitchOption<CampView>[] = [
  { id: "upcoming", label: "Upcoming" },
  { id: "past", label: "Past camps" },
]

export const bankViews: SwitchOption<BankView>[] = [
  { id: "hospital", label: "Hospital blood banks" },
  { id: "organisation", label: "Other organisations" },
]

export const ALL_GROUPS = "All"

export const bloodGroups: BloodGroup[] = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"]

// Below this many units a blood group shows as "Low stock"
export const LOW_STOCK_UNITS = 10

// Only some Seva hospitals have a blood bank. Hospitals not listed here do not appear on the Blood banks tab.
// hospitalId must match an id in hospitalsList. stock = units available per blood group (0 = out of stock).
export const hospitalBloodBanks: HospitalBloodBank[] = [
  {
    hospitalId: "1",
    phone: "+91 33 0000 0101",
    timings: "Open 24 hours",
    stock: { "A+": 42, "A-": 0, "B+": 35, "B-": 0, "O+": 58, "O-": 9, "AB+": 16, "AB-": 0 },
  },
  {
    hospitalId: "2",
    phone: "+91 33 0000 0102",
    timings: "Open 24 hours",
    stock: { "A+": 30, "A-": 12, "B+": 25, "B-": 0, "O+": 40, "O-": 7, "AB+": 0, "AB-": 0 },
  },
  {
    hospitalId: "5",
    phone: "+91 33 0000 0105",
    timings: "8:00 AM - 8:00 PM",
    stock: { "A+": 20, "A-": 0, "B+": 18, "B-": 6, "O+": 33, "O-": 0, "AB+": 0, "AB-": 3 },
  },
]
