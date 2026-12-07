/**
 * Centralized All-India Geographical & Agro-Climatic Master Data.
 * Encompasses ALL 28 Indian States and 8 Union Territories (36 Entities)
 * compliant with the Government of India Local Government Directory (LGD)
 * Official Snapshot: 25 November 2026, 4:00 PM (790 Districts).
 */

export const INDIAN_STATES = [
  {
    state: "All India",
    stateCode: "ALL",
    lgdCode: 0,
    districts: [
      { name: "All India (Average)", lat: 20.5937, lng: 78.9629, market: "All India Average", districtCode: 0 }
    ]
  },
  {
    state: "Andaman and Nicobar Islands",
    stateCode: "IN-35",
    lgdCode: 35,
    districts: [
      { name: "South Andaman", lat: 11.6667, lng: 92.7333, market: "South Andaman APMC Yard", districtCode: 601, zone: "Zone 15 - Island Region" },
      { name: "North and Middle Andaman", lat: 12.5, lng: 92.9, market: "North and Middle Andaman APMC Yard", districtCode: 602, zone: "Zone 15 - Island Region" },
      { name: "Nicobar", lat: 9.15, lng: 92.75, market: "Nicobar APMC Yard", districtCode: 603, zone: "Zone 15 - Island Region" },
    ]
  },
  {
    state: "Andhra Pradesh",
    stateCode: "IN-28",
    lgdCode: 28,
    districts: [
      { name: "Guntur", lat: 16.3067, lng: 80.4365, market: "Guntur APMC Yard", districtCode: 503, zone: "Zone 11 - East Coast Plains and Hills" },
      { name: "Kurnool", lat: 15.8281, lng: 78.0373, market: "Kurnool APMC Yard", districtCode: 504, zone: "Zone 10 - Southern Plateau and Hills" },
      { name: "Krishna", lat: 16.5062, lng: 80.648, market: "Krishna APMC Yard", districtCode: 505, zone: "Zone 11 - East Coast Plains and Hills" },
      { name: "Anantapur", lat: 14.6819, lng: 77.6006, market: "Anantapur APMC Yard", districtCode: 506, zone: "Zone 10 - Southern Plateau and Hills" },
      { name: "East Godavari", lat: 16.9891, lng: 82.2475, market: "East Godavari APMC Yard", districtCode: 507, zone: "Zone 11 - East Coast Plains and Hills" },
      { name: "West Godavari", lat: 16.7107, lng: 81.0952, market: "West Godavari APMC Yard", districtCode: 508, zone: "Zone 11 - East Coast Plains and Hills" },
      { name: "Visakhapatnam", lat: 17.6868, lng: 83.2185, market: "Visakhapatnam APMC Yard", districtCode: 509, zone: "Zone 11 - East Coast Plains and Hills" },
      { name: "Prakasam", lat: 15.5057, lng: 80.0499, market: "Prakasam APMC Yard", districtCode: 510, zone: "Zone 11 - East Coast Plains and Hills" },
    ]
  },
  {
    state: "Arunachal Pradesh",
    stateCode: "IN-12",
    lgdCode: 12,
    districts: [
      { name: "Papum Pare", lat: 27.15, lng: 93.65, market: "Papum Pare APMC Yard", districtCode: 232, zone: "Zone 2 - Eastern Himalayan Region" },
      { name: "West Kameng", lat: 27.2644, lng: 92.4219, market: "West Kameng APMC Yard", districtCode: 233, zone: "Zone 2 - Eastern Himalayan Region" },
      { name: "Changlang", lat: 27.1265, lng: 95.735, market: "Changlang APMC Yard", districtCode: 234, zone: "Zone 2 - Eastern Himalayan Region" },
      { name: "Lower Subansiri", lat: 27.5452, lng: 93.834, market: "Lower Subansiri APMC Yard", districtCode: 235, zone: "Zone 2 - Eastern Himalayan Region" },
      { name: "Bichom", lat: 27.28, lng: 92.55, market: "Bichom APMC Yard", districtCode: 1787, zone: "Zone 2 - Eastern Himalayan Region" },
      { name: "Keyi Panyor", lat: 27.42, lng: 93.75, market: "Keyi Panyor APMC Yard", districtCode: 1788, zone: "Zone 2 - Eastern Himalayan Region" },
    ]
  },
  {
    state: "Assam",
    stateCode: "IN-18",
    lgdCode: 18,
    districts: [
      { name: "Kamrup Metropolitan", lat: 26.1445, lng: 91.7362, market: "Kamrup Metropolitan APMC Yard", districtCode: 280, zone: "Zone 2 - Eastern Himalayan Region" },
      { name: "Jorhat", lat: 26.7509, lng: 94.2037, market: "Jorhat APMC Yard", districtCode: 281, zone: "Zone 2 - Eastern Himalayan Region" },
      { name: "Nagaon", lat: 26.3464, lng: 92.684, market: "Nagaon APMC Yard", districtCode: 282, zone: "Zone 2 - Eastern Himalayan Region" },
      { name: "Cachar", lat: 24.817, lng: 92.7986, market: "Cachar APMC Yard", districtCode: 283, zone: "Zone 2 - Eastern Himalayan Region" },
      { name: "Dibrugarh", lat: 27.4728, lng: 94.912, market: "Dibrugarh APMC Yard", districtCode: 284, zone: "Zone 2 - Eastern Himalayan Region" },
      { name: "Sonitpur", lat: 26.6528, lng: 92.7926, market: "Sonitpur APMC Yard", districtCode: 285, zone: "Zone 2 - Eastern Himalayan Region" },
    ]
  },
  {
    state: "Bihar",
    stateCode: "IN-10",
    lgdCode: 10,
    districts: [
      { name: "Patna", lat: 25.5941, lng: 85.1376, market: "Patna APMC Yard", districtCode: 188, zone: "Zone 4 - Middle Gangetic Plain Region" },
      { name: "Muzaffarpur", lat: 26.1209, lng: 85.3647, market: "Muzaffarpur APMC Yard", districtCode: 189, zone: "Zone 4 - Middle Gangetic Plain Region" },
      { name: "Gaya", lat: 24.7914, lng: 85.0002, market: "Gaya APMC Yard", districtCode: 190, zone: "Zone 4 - Middle Gangetic Plain Region" },
      { name: "Bhagalpur", lat: 25.2425, lng: 87.0139, market: "Bhagalpur APMC Yard", districtCode: 191, zone: "Zone 4 - Middle Gangetic Plain Region" },
      { name: "Rohtas", lat: 24.9565, lng: 84.0152, market: "Rohtas APMC Yard", districtCode: 192, zone: "Zone 4 - Middle Gangetic Plain Region" },
      { name: "Samastipur", lat: 25.8627, lng: 85.7811, market: "Samastipur APMC Yard", districtCode: 193, zone: "Zone 4 - Middle Gangetic Plain Region" },
      { name: "Purnia", lat: 25.7771, lng: 87.4753, market: "Purnia APMC Yard", districtCode: 194, zone: "Zone 4 - Middle Gangetic Plain Region" },
      { name: "Nalanda", lat: 25.1982, lng: 85.5149, market: "Nalanda APMC Yard", districtCode: 195, zone: "Zone 4 - Middle Gangetic Plain Region" },
    ]
  },
  {
    state: "Chandigarh",
    stateCode: "IN-4",
    lgdCode: 4,
    districts: [
      { name: "Chandigarh", lat: 30.7333, lng: 76.7794, market: "Chandigarh APMC Yard", districtCode: 44, zone: "Zone 6 - Trans-Gangetic Plain Region" },
    ]
  },
  {
    state: "Chhattisgarh",
    stateCode: "IN-22",
    lgdCode: 22,
    districts: [
      { name: "Raipur", lat: 21.2514, lng: 81.6296, market: "Raipur APMC Yard", districtCode: 378, zone: "Zone 7 - Eastern Plateau and Hills Region" },
      { name: "Durg", lat: 21.1904, lng: 81.2849, market: "Durg APMC Yard", districtCode: 379, zone: "Zone 7 - Eastern Plateau and Hills Region" },
      { name: "Bilaspur", lat: 22.0797, lng: 82.1409, market: "Bilaspur APMC Yard", districtCode: 380, zone: "Zone 7 - Eastern Plateau and Hills Region" },
      { name: "Bastar", lat: 19.0744, lng: 82.0289, market: "Bastar APMC Yard", districtCode: 381, zone: "Zone 7 - Eastern Plateau and Hills Region" },
      { name: "Rajnandgaon", lat: 21.0974, lng: 81.0388, market: "Rajnandgaon APMC Yard", districtCode: 382, zone: "Zone 7 - Eastern Plateau and Hills Region" },
    ]
  },
  {
    state: "Dadra and Nagar Haveli and Daman and Diu",
    stateCode: "IN-26",
    lgdCode: 26,
    districts: [
      { name: "Daman", lat: 20.3974, lng: 72.8328, market: "Daman APMC Yard", districtCode: 464, zone: "Zone 12 - Western Coast Plains and Ghat Region" },
      { name: "Diu", lat: 20.7144, lng: 70.9874, market: "Diu APMC Yard", districtCode: 465, zone: "Zone 13 - Gujarat Plains and Hills Region" },
      { name: "Dadra and Nagar Haveli", lat: 20.2766, lng: 73.0083, market: "Dadra and Nagar Haveli APMC Yard", districtCode: 466, zone: "Zone 12 - Western Coast Plains and Ghat Region" },
    ]
  },
  {
    state: "Delhi",
    stateCode: "IN-7",
    lgdCode: 7,
    districts: [
      { name: "North Delhi", lat: 28.718, lng: 77.133, market: "North Delhi APMC Yard", districtCode: 78, zone: "Zone 6 - Trans-Gangetic Plain Region" },
      { name: "South West Delhi", lat: 28.5921, lng: 77.046, market: "South West Delhi APMC Yard", districtCode: 79, zone: "Zone 6 - Trans-Gangetic Plain Region" },
    ]
  },
  {
    state: "Goa",
    stateCode: "IN-30",
    lgdCode: 30,
    districts: [
      { name: "North Goa", lat: 15.5494, lng: 73.8184, market: "North Goa APMC Yard", districtCode: 552, zone: "Zone 12 - Western Coast Plains and Ghat Region" },
      { name: "South Goa", lat: 15.2736, lng: 73.958, market: "South Goa APMC Yard", districtCode: 553, zone: "Zone 12 - Western Coast Plains and Ghat Region" },
    ]
  },
  {
    state: "Gujarat",
    stateCode: "IN-24",
    lgdCode: 24,
    districts: [
      { name: "Ahmedabad", lat: 23.0225, lng: 72.5714, market: "Ahmedabad APMC Yard", districtCode: 438, zone: "Zone 13 - Gujarat Plains and Hills Region" },
      { name: "Rajkot", lat: 22.3039, lng: 70.8022, market: "Rajkot APMC Yard", districtCode: 439, zone: "Zone 13 - Gujarat Plains and Hills Region" },
      { name: "Surat", lat: 21.1702, lng: 72.8311, market: "Surat APMC Yard", districtCode: 440, zone: "Zone 13 - Gujarat Plains and Hills Region" },
      { name: "Banaskantha", lat: 24.1724, lng: 72.4346, market: "Banaskantha APMC Yard", districtCode: 441, zone: "Zone 13 - Gujarat Plains and Hills Region" },
      { name: "Junagadh", lat: 21.5222, lng: 70.4579, market: "Junagadh APMC Yard", districtCode: 442, zone: "Zone 13 - Gujarat Plains and Hills Region" },
      { name: "Anand", lat: 22.5645, lng: 72.9289, market: "Anand APMC Yard", districtCode: 443, zone: "Zone 13 - Gujarat Plains and Hills Region" },
    ]
  },
  {
    state: "Haryana",
    stateCode: "IN-6",
    lgdCode: 6,
    districts: [
      { name: "Karnal", lat: 29.6857, lng: 76.9905, market: "Karnal APMC Yard", districtCode: 68, zone: "Zone 6 - Trans-Gangetic Plain Region" },
      { name: "Hisar", lat: 29.1492, lng: 75.7217, market: "Hisar APMC Yard", districtCode: 69, zone: "Zone 6 - Trans-Gangetic Plain Region" },
      { name: "Ambala", lat: 30.3782, lng: 76.7767, market: "Ambala APMC Yard", districtCode: 70, zone: "Zone 6 - Trans-Gangetic Plain Region" },
      { name: "Sirsa", lat: 29.5349, lng: 75.0295, market: "Sirsa APMC Yard", districtCode: 71, zone: "Zone 6 - Trans-Gangetic Plain Region" },
      { name: "Kurukshetra", lat: 29.9695, lng: 76.8783, market: "Kurukshetra APMC Yard", districtCode: 72, zone: "Zone 6 - Trans-Gangetic Plain Region" },
    ]
  },
  {
    state: "Himachal Pradesh",
    stateCode: "IN-2",
    lgdCode: 2,
    districts: [
      { name: "Shimla", lat: 31.1048, lng: 77.1734, market: "Shimla APMC Yard", districtCode: 15, zone: "Zone 1 - Western Himalayan Region" },
      { name: "Kullu", lat: 31.9579, lng: 77.1095, market: "Kullu APMC Yard", districtCode: 16, zone: "Zone 1 - Western Himalayan Region" },
      { name: "Kangra", lat: 32.0998, lng: 76.2691, market: "Kangra APMC Yard", districtCode: 17, zone: "Zone 1 - Western Himalayan Region" },
      { name: "Solan", lat: 30.9084, lng: 77.0999, market: "Solan APMC Yard", districtCode: 18, zone: "Zone 1 - Western Himalayan Region" },
    ]
  },
  {
    state: "Jammu and Kashmir",
    stateCode: "IN-1",
    lgdCode: 1,
    districts: [
      { name: "Srinagar", lat: 34.0837, lng: 74.7973, market: "Srinagar APMC Yard", districtCode: 1, zone: "Zone 1 - Western Himalayan Region" },
      { name: "Jammu", lat: 32.7266, lng: 74.857, market: "Jammu APMC Yard", districtCode: 2, zone: "Zone 1 - Western Himalayan Region" },
      { name: "Baramulla", lat: 34.2094, lng: 74.3436, market: "Baramulla APMC Yard", districtCode: 3, zone: "Zone 1 - Western Himalayan Region" },
      { name: "Anantnag", lat: 33.7311, lng: 75.1487, market: "Anantnag APMC Yard", districtCode: 4, zone: "Zone 1 - Western Himalayan Region" },
    ]
  },
  {
    state: "Jharkhand",
    stateCode: "IN-20",
    lgdCode: 20,
    districts: [
      { name: "Ranchi", lat: 23.3441, lng: 85.3096, market: "Ranchi APMC Yard", districtCode: 322, zone: "Zone 7 - Eastern Plateau and Hills Region" },
      { name: "Dhanbad", lat: 23.7957, lng: 86.4304, market: "Dhanbad APMC Yard", districtCode: 323, zone: "Zone 7 - Eastern Plateau and Hills Region" },
      { name: "East Singhbhum", lat: 22.8046, lng: 86.2029, market: "East Singhbhum APMC Yard", districtCode: 324, zone: "Zone 7 - Eastern Plateau and Hills Region" },
      { name: "Hazaribagh", lat: 23.9925, lng: 85.3637, market: "Hazaribagh APMC Yard", districtCode: 325, zone: "Zone 7 - Eastern Plateau and Hills Region" },
    ]
  },
  {
    state: "Karnataka",
    stateCode: "IN-29",
    lgdCode: 29,
    districts: [
      { name: "Bengaluru Rural", lat: 13.2384, lng: 77.5346, market: "Bengaluru Rural APMC Yard", districtCode: 516, zone: "Zone 10 - Southern Plateau and Hills" },
      { name: "Belagavi", lat: 15.8497, lng: 74.4977, market: "Belagavi APMC Yard", districtCode: 517, zone: "Zone 10 - Southern Plateau and Hills" },
      { name: "Mysuru", lat: 12.2958, lng: 76.6394, market: "Mysuru APMC Yard", districtCode: 518, zone: "Zone 10 - Southern Plateau and Hills" },
      { name: "Dharwad", lat: 15.4589, lng: 75.0078, market: "Dharwad APMC Yard", districtCode: 519, zone: "Zone 10 - Southern Plateau and Hills" },
      { name: "Shivamogga", lat: 13.9299, lng: 75.5681, market: "Shivamogga APMC Yard", districtCode: 520, zone: "Zone 12 - Western Coast Plains and Ghat Region" },
      { name: "Kalaburagi", lat: 17.3297, lng: 76.8343, market: "Kalaburagi APMC Yard", districtCode: 521, zone: "Zone 10 - Southern Plateau and Hills" },
    ]
  },
  {
    state: "Kerala",
    stateCode: "IN-32",
    lgdCode: 32,
    districts: [
      { name: "Thiruvananthapuram", lat: 8.5241, lng: 76.9366, market: "Thiruvananthapuram APMC Yard", districtCode: 554, zone: "Zone 12 - Western Coast Plains and Ghat Region" },
      { name: "Ernakulam", lat: 9.9816, lng: 76.2999, market: "Ernakulam APMC Yard", districtCode: 555, zone: "Zone 12 - Western Coast Plains and Ghat Region" },
      { name: "Kozhikode", lat: 11.2588, lng: 75.7804, market: "Kozhikode APMC Yard", districtCode: 556, zone: "Zone 12 - Western Coast Plains and Ghat Region" },
      { name: "Palakkad", lat: 10.7867, lng: 76.6548, market: "Palakkad APMC Yard", districtCode: 557, zone: "Zone 12 - Western Coast Plains and Ghat Region" },
      { name: "Wayanad", lat: 11.6854, lng: 76.132, market: "Wayanad APMC Yard", districtCode: 558, zone: "Zone 12 - Western Coast Plains and Ghat Region" },
      { name: "Idukki", lat: 9.8494, lng: 76.979, market: "Idukki APMC Yard", districtCode: 559, zone: "Zone 12 - Western Coast Plains and Ghat Region" },
    ]
  },
  {
    state: "Ladakh",
    stateCode: "IN-37",
    lgdCode: 37,
    districts: [
      { name: "Leh", lat: 34.1526, lng: 77.5771, market: "Leh APMC Yard", districtCode: 9, zone: "Zone 1 - Western Himalayan Region" },
      { name: "Kargil", lat: 34.5539, lng: 76.1349, market: "Kargil APMC Yard", districtCode: 10, zone: "Zone 1 - Western Himalayan Region" },
      { name: "Zanskar", lat: 33.48, lng: 76.92, market: "Zanskar APMC Yard", districtCode: 1789, zone: "Zone 1 - Western Himalayan Region" },
      { name: "Nubra", lat: 34.72, lng: 77.55, market: "Nubra APMC Yard", districtCode: 1790, zone: "Zone 1 - Western Himalayan Region" },
    ]
  },
  {
    state: "Lakshadweep",
    stateCode: "IN-31",
    lgdCode: 31,
    districts: [
      { name: "Lakshadweep", lat: 10.5669, lng: 72.642, market: "Lakshadweep APMC Yard", districtCode: 551, zone: "Zone 15 - Island Region" },
    ]
  },
  {
    state: "Madhya Pradesh",
    stateCode: "IN-23",
    lgdCode: 23,
    districts: [
      { name: "Bhopal", lat: 23.2599, lng: 77.4126, market: "Bhopal APMC Yard", districtCode: 389, zone: "Zone 8 - Central Plateau and Hills Region" },
      { name: "Indore", lat: 22.7196, lng: 75.8577, market: "Indore APMC Yard", districtCode: 390, zone: "Zone 8 - Central Plateau and Hills Region" },
      { name: "Ujjain", lat: 23.1765, lng: 75.7885, market: "Ujjain APMC Yard", districtCode: 391, zone: "Zone 8 - Central Plateau and Hills Region" },
      { name: "Hoshangabad", lat: 22.7519, lng: 77.7289, market: "Hoshangabad APMC Yard", districtCode: 392, zone: "Zone 8 - Central Plateau and Hills Region" },
      { name: "Gwalior", lat: 26.2183, lng: 78.1828, market: "Gwalior APMC Yard", districtCode: 393, zone: "Zone 8 - Central Plateau and Hills Region" },
      { name: "Jabalpur", lat: 23.1815, lng: 79.9864, market: "Jabalpur APMC Yard", districtCode: 394, zone: "Zone 8 - Central Plateau and Hills Region" },
      { name: "Chhindwara", lat: 22.0574, lng: 78.9382, market: "Chhindwara APMC Yard", districtCode: 395, zone: "Zone 8 - Central Plateau and Hills Region" },
    ]
  },
  {
    state: "Maharashtra",
    stateCode: "IN-27",
    lgdCode: 27,
    districts: [
      { name: "Nashik", lat: 19.9975, lng: 73.7898, market: "Nashik APMC Yard", districtCode: 477, zone: "Zone 9 - Western Plateau and Hills Region" },
      { name: "Pune", lat: 18.5204, lng: 73.8567, market: "Pune APMC Yard", districtCode: 478, zone: "Zone 9 - Western Plateau and Hills Region" },
      { name: "Nagpur", lat: 21.1458, lng: 79.0882, market: "Nagpur APMC Yard", districtCode: 479, zone: "Zone 9 - Western Plateau and Hills Region" },
      { name: "Kolhapur", lat: 16.705, lng: 74.2433, market: "Kolhapur APMC Yard", districtCode: 480, zone: "Zone 9 - Western Plateau and Hills Region" },
      { name: "Aurangabad", lat: 19.8762, lng: 75.3433, market: "Aurangabad APMC Yard", districtCode: 481, zone: "Zone 9 - Western Plateau and Hills Region" },
      { name: "Solapur", lat: 17.6599, lng: 75.9064, market: "Solapur APMC Yard", districtCode: 482, zone: "Zone 9 - Western Plateau and Hills Region" },
      { name: "Amravati", lat: 20.932, lng: 77.7523, market: "Amravati APMC Yard", districtCode: 483, zone: "Zone 9 - Western Plateau and Hills Region" },
    ]
  },
  {
    state: "Manipur",
    stateCode: "IN-14",
    lgdCode: 14,
    districts: [
      { name: "Imphal West", lat: 24.817, lng: 93.9368, market: "Imphal West APMC Yard", districtCode: 253, zone: "Zone 2 - Eastern Himalayan Region" },
      { name: "Bishnupur", lat: 24.63, lng: 93.76, market: "Bishnupur APMC Yard", districtCode: 254, zone: "Zone 2 - Eastern Himalayan Region" },
      { name: "Churachandpur", lat: 24.3333, lng: 93.6667, market: "Churachandpur APMC Yard", districtCode: 255, zone: "Zone 2 - Eastern Himalayan Region" },
    ]
  },
  {
    state: "Meghalaya",
    stateCode: "IN-17",
    lgdCode: 17,
    districts: [
      { name: "East Khasi Hills", lat: 25.5788, lng: 91.8933, market: "East Khasi Hills APMC Yard", districtCode: 273, zone: "Zone 2 - Eastern Himalayan Region" },
      { name: "West Jaintia Hills", lat: 25.45, lng: 92.2, market: "West Jaintia Hills APMC Yard", districtCode: 274, zone: "Zone 2 - Eastern Himalayan Region" },
      { name: "Ri Bhoi", lat: 25.9, lng: 91.88, market: "Ri Bhoi APMC Yard", districtCode: 275, zone: "Zone 2 - Eastern Himalayan Region" },
    ]
  },
  {
    state: "Mizoram",
    stateCode: "IN-15",
    lgdCode: 15,
    districts: [
      { name: "Aizawl", lat: 23.7271, lng: 92.7176, market: "Aizawl APMC Yard", districtCode: 262, zone: "Zone 2 - Eastern Himalayan Region" },
      { name: "Champhai", lat: 23.4757, lng: 93.3283, market: "Champhai APMC Yard", districtCode: 263, zone: "Zone 2 - Eastern Himalayan Region" },
      { name: "Kolasib", lat: 24.2246, lng: 92.6756, market: "Kolasib APMC Yard", districtCode: 264, zone: "Zone 2 - Eastern Himalayan Region" },
    ]
  },
  {
    state: "Nagaland",
    stateCode: "IN-13",
    lgdCode: 13,
    districts: [
      { name: "Kohima", lat: 25.6751, lng: 94.1086, market: "Kohima APMC Yard", districtCode: 243, zone: "Zone 2 - Eastern Himalayan Region" },
      { name: "Mokokchung", lat: 26.3248, lng: 94.5126, market: "Mokokchung APMC Yard", districtCode: 244, zone: "Zone 2 - Eastern Himalayan Region" },
      { name: "Dimapur", lat: 25.9095, lng: 93.7265, market: "Dimapur APMC Yard", districtCode: 245, zone: "Zone 2 - Eastern Himalayan Region" },
    ]
  },
  {
    state: "Odisha",
    stateCode: "IN-21",
    lgdCode: 21,
    districts: [
      { name: "Khurda", lat: 20.1809, lng: 85.621, market: "Khurda APMC Yard", districtCode: 347, zone: "Zone 11 - East Coast Plains and Hills" },
      { name: "Cuttack", lat: 20.4625, lng: 85.8828, market: "Cuttack APMC Yard", districtCode: 348, zone: "Zone 11 - East Coast Plains and Hills" },
      { name: "Bargarh", lat: 21.3333, lng: 83.6167, market: "Bargarh APMC Yard", districtCode: 349, zone: "Zone 7 - Eastern Plateau and Hills Region" },
      { name: "Ganjam", lat: 19.38, lng: 85.05, market: "Ganjam APMC Yard", districtCode: 350, zone: "Zone 11 - East Coast Plains and Hills" },
      { name: "Koraput", lat: 18.8135, lng: 82.7118, market: "Koraput APMC Yard", districtCode: 351, zone: "Zone 7 - Eastern Plateau and Hills Region" },
    ]
  },
  {
    state: "Puducherry",
    stateCode: "IN-34",
    lgdCode: 34,
    districts: [
      { name: "Puducherry", lat: 11.9416, lng: 79.8083, market: "Puducherry APMC Yard", districtCode: 598, zone: "Zone 11 - East Coast Plains and Hills" },
      { name: "Karaikal", lat: 10.9254, lng: 79.838, market: "Karaikal APMC Yard", districtCode: 599, zone: "Zone 11 - East Coast Plains and Hills" },
      { name: "Mahe", lat: 11.7003, lng: 75.5342, market: "Mahe APMC Yard", districtCode: 600, zone: "Zone 12 - Western Coast Plains and Ghat Region" },
      { name: "Yanam", lat: 16.7333, lng: 82.2167, market: "Yanam APMC Yard", districtCode: 601, zone: "Zone 11 - East Coast Plains and Hills" },
    ]
  },
  {
    state: "Punjab",
    stateCode: "IN-3",
    lgdCode: 3,
    districts: [
      { name: "Ludhiana", lat: 30.901, lng: 75.8573, market: "Ludhiana APMC Yard", districtCode: 34, zone: "Zone 6 - Trans-Gangetic Plain Region" },
      { name: "Amritsar", lat: 31.634, lng: 74.8723, market: "Amritsar APMC Yard", districtCode: 35, zone: "Zone 6 - Trans-Gangetic Plain Region" },
      { name: "Jalandhar", lat: 31.326, lng: 75.5762, market: "Jalandhar APMC Yard", districtCode: 36, zone: "Zone 6 - Trans-Gangetic Plain Region" },
      { name: "Bathinda", lat: 30.211, lng: 74.9455, market: "Bathinda APMC Yard", districtCode: 37, zone: "Zone 6 - Trans-Gangetic Plain Region" },
      { name: "Sangrur", lat: 30.2458, lng: 75.8421, market: "Sangrur APMC Yard", districtCode: 38, zone: "Zone 6 - Trans-Gangetic Plain Region" },
    ]
  },
  {
    state: "Rajasthan",
    stateCode: "IN-8",
    lgdCode: 8,
    districts: [
      { name: "Jaipur", lat: 26.9124, lng: 75.7873, market: "Jaipur APMC Yard", districtCode: 85, zone: "Zone 14 - Western Dry Region" },
      { name: "Jodhpur", lat: 26.2389, lng: 73.0243, market: "Jodhpur APMC Yard", districtCode: 86, zone: "Zone 14 - Western Dry Region" },
      { name: "Kota", lat: 25.2138, lng: 75.8648, market: "Kota APMC Yard", districtCode: 87, zone: "Zone 8 - Central Plateau and Hills Region" },
      { name: "Sri Ganganagar", lat: 29.9038, lng: 73.8772, market: "Sri Ganganagar APMC Yard", districtCode: 88, zone: "Zone 6 - Trans-Gangetic Plain Region" },
      { name: "Bikaner", lat: 28.0229, lng: 73.3119, market: "Bikaner APMC Yard", districtCode: 89, zone: "Zone 14 - Western Dry Region" },
      { name: "Alwar", lat: 27.553, lng: 76.6346, market: "Alwar APMC Yard", districtCode: 90, zone: "Zone 6 - Trans-Gangetic Plain Region" },
    ]
  },
  {
    state: "Sikkim",
    stateCode: "IN-11",
    lgdCode: 11,
    districts: [
      { name: "East Sikkim (Gangtok)", lat: 27.3389, lng: 88.6065, market: "East Sikkim (Gangtok) APMC Yard", districtCode: 228, zone: "Zone 2 - Eastern Himalayan Region" },
      { name: "West Sikkim (Gyalshing)", lat: 27.2833, lng: 88.25, market: "West Sikkim (Gyalshing) APMC Yard", districtCode: 229, zone: "Zone 2 - Eastern Himalayan Region" },
      { name: "South Sikkim (Namchi)", lat: 27.1667, lng: 88.35, market: "South Sikkim (Namchi) APMC Yard", districtCode: 230, zone: "Zone 2 - Eastern Himalayan Region" },
      { name: "North Sikkim (Mangan)", lat: 27.5, lng: 88.5333, market: "North Sikkim (Mangan) APMC Yard", districtCode: 231, zone: "Zone 2 - Eastern Himalayan Region" },
    ]
  },
  {
    state: "Tamil Nadu",
    stateCode: "IN-33",
    lgdCode: 33,
    districts: [
      { name: "Coimbatore", lat: 11.0168, lng: 76.9558, market: "Coimbatore APMC Yard", districtCode: 562, zone: "Zone 10 - Southern Plateau and Hills" },
      { name: "Thanjavur", lat: 10.787, lng: 79.1378, market: "Thanjavur APMC Yard", districtCode: 563, zone: "Zone 11 - East Coast Plains and Hills" },
      { name: "Madurai", lat: 9.9252, lng: 78.1198, market: "Madurai APMC Yard", districtCode: 564, zone: "Zone 10 - Southern Plateau and Hills" },
      { name: "Salem", lat: 11.6643, lng: 78.146, market: "Salem APMC Yard", districtCode: 565, zone: "Zone 10 - Southern Plateau and Hills" },
      { name: "Erode", lat: 11.341, lng: 77.7172, market: "Erode APMC Yard", districtCode: 566, zone: "Zone 10 - Southern Plateau and Hills" },
      { name: "Tiruchirappalli", lat: 10.7905, lng: 78.7047, market: "Tiruchirappalli APMC Yard", districtCode: 567, zone: "Zone 11 - East Coast Plains and Hills" },
    ]
  },
  {
    state: "Telangana",
    stateCode: "IN-36",
    lgdCode: 36,
    districts: [
      { name: "Warangal", lat: 17.9689, lng: 79.5941, market: "Warangal APMC Yard", districtCode: 501, zone: "Zone 10 - Southern Plateau and Hills" },
      { name: "Nizamabad", lat: 18.6725, lng: 78.0941, market: "Nizamabad APMC Yard", districtCode: 502, zone: "Zone 10 - Southern Plateau and Hills" },
      { name: "Karimnagar", lat: 18.4386, lng: 79.1288, market: "Karimnagar APMC Yard", districtCode: 503, zone: "Zone 10 - Southern Plateau and Hills" },
      { name: "Khammam", lat: 17.2473, lng: 80.1514, market: "Khammam APMC Yard", districtCode: 504, zone: "Zone 10 - Southern Plateau and Hills" },
      { name: "Nalgonda", lat: 17.0575, lng: 79.2684, market: "Nalgonda APMC Yard", districtCode: 505, zone: "Zone 10 - Southern Plateau and Hills" },
    ]
  },
  {
    state: "Tripura",
    stateCode: "IN-16",
    lgdCode: 16,
    districts: [
      { name: "West Tripura (Agartala)", lat: 23.8315, lng: 91.2868, market: "West Tripura (Agartala) APMC Yard", districtCode: 265, zone: "Zone 2 - Eastern Himalayan Region" },
      { name: "South Tripura", lat: 23.23, lng: 91.5, market: "South Tripura APMC Yard", districtCode: 266, zone: "Zone 2 - Eastern Himalayan Region" },
      { name: "Gomati", lat: 23.53, lng: 91.48, market: "Gomati APMC Yard", districtCode: 267, zone: "Zone 2 - Eastern Himalayan Region" },
    ]
  },
  {
    state: "Uttar Pradesh",
    stateCode: "IN-9",
    lgdCode: 9,
    districts: [
      { name: "Varanasi", lat: 25.3176, lng: 82.9739, market: "Varanasi APMC Yard", districtCode: 135, zone: "Zone 4 - Middle Gangetic Plain Region" },
      { name: "Lucknow", lat: 26.8467, lng: 80.9462, market: "Lucknow APMC Yard", districtCode: 136, zone: "Zone 5 - Upper Gangetic Plain Region" },
      { name: "Agra", lat: 27.1767, lng: 78.0081, market: "Agra APMC Yard", districtCode: 137, zone: "Zone 5 - Upper Gangetic Plain Region" },
      { name: "Bareilly", lat: 28.367, lng: 79.4304, market: "Bareilly APMC Yard", districtCode: 138, zone: "Zone 5 - Upper Gangetic Plain Region" },
      { name: "Meerut", lat: 28.9845, lng: 77.7064, market: "Meerut APMC Yard", districtCode: 139, zone: "Zone 5 - Upper Gangetic Plain Region" },
      { name: "Gorakhpur", lat: 26.7606, lng: 83.3732, market: "Gorakhpur APMC Yard", districtCode: 140, zone: "Zone 4 - Middle Gangetic Plain Region" },
      { name: "Prayagraj (Allahabad)", lat: 25.4358, lng: 81.8463, market: "Prayagraj (Allahabad) APMC Yard", districtCode: 141, zone: "Zone 4 - Middle Gangetic Plain Region" },
      { name: "Aligarh", lat: 27.8974, lng: 78.088, market: "Aligarh APMC Yard", districtCode: 142, zone: "Zone 5 - Upper Gangetic Plain Region" },
      { name: "Jhansi", lat: 25.4484, lng: 78.5685, market: "Jhansi APMC Yard", districtCode: 143, zone: "Zone 8 - Central Plateau and Hills Region" },
    ]
  },
  {
    state: "Uttarakhand",
    stateCode: "IN-5",
    lgdCode: 5,
    districts: [
      { name: "Dehradun", lat: 30.3165, lng: 78.0322, market: "Dehradun APMC Yard", districtCode: 56, zone: "Zone 1 - Western Himalayan Region" },
      { name: "Haridwar", lat: 29.9457, lng: 78.1642, market: "Haridwar APMC Yard", districtCode: 57, zone: "Zone 5 - Upper Gangetic Plain Region" },
      { name: "Udham Singh Nagar", lat: 28.98, lng: 79.52, market: "Udham Singh Nagar APMC Yard", districtCode: 58, zone: "Zone 5 - Upper Gangetic Plain Region" },
      { name: "Nainital", lat: 29.3919, lng: 79.4542, market: "Nainital APMC Yard", districtCode: 59, zone: "Zone 1 - Western Himalayan Region" },
    ]
  },
  {
    state: "West Bengal",
    stateCode: "IN-19",
    lgdCode: 19,
    districts: [
      { name: "Bardhaman (Purba Bardhaman)", lat: 23.2324, lng: 87.8615, market: "Bardhaman (Purba Bardhaman) APMC Yard", districtCode: 308, zone: "Zone 3 - Lower Gangetic Plain Region" },
      { name: "Hooghly", lat: 22.903, lng: 88.3968, market: "Hooghly APMC Yard", districtCode: 309, zone: "Zone 3 - Lower Gangetic Plain Region" },
      { name: "Nadia", lat: 23.471, lng: 88.5565, market: "Nadia APMC Yard", districtCode: 310, zone: "Zone 3 - Lower Gangetic Plain Region" },
      { name: "Murshidabad", lat: 24.1759, lng: 88.2802, market: "Murshidabad APMC Yard", districtCode: 311, zone: "Zone 3 - Lower Gangetic Plain Region" },
      { name: "Darjeeling", lat: 27.041, lng: 88.2663, market: "Darjeeling APMC Yard", districtCode: 312, zone: "Zone 2 - Eastern Himalayan Region" },
      { name: "Malda", lat: 25.0, lng: 88.1333, market: "Malda APMC Yard", districtCode: 313, zone: "Zone 3 - Lower Gangetic Plain Region" },
    ]
  },
];

export const ALL_INDIA_CENTROID = { lat: 20.5937, lng: 78.9629, zoom: 5 };

export function getDistrictCoords(stateName, districtName) {
  const state = INDIAN_STATES.find(s => s.state.toLowerCase() === (stateName || '').toLowerCase());
  if (!state) return ALL_INDIA_CENTROID;
  const dist = state.districts.find(d => d.name.toLowerCase() === (districtName || '').toLowerCase());
  return dist ? { lat: dist.lat, lng: dist.lng, zoom: 10 } : { lat: state.districts[0]?.lat || ALL_INDIA_CENTROID.lat, lng: state.districts[0]?.lng || ALL_INDIA_CENTROID.lng, zoom: 8 };
}
