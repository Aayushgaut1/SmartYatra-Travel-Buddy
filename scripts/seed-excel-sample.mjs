/**
 * Builds a filled Travel_Data workbook matching Travel_Basic_Data_Sheet columns.
 * Output: data/Travel_Basic_Data_Sheet_filled.xlsx
 *
 * Run: node scripts/seed-excel-sample.mjs
 */

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import xlsx from "xlsx";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const outPath = path.join(root, "data", "Travel_Basic_Data_Sheet_filled.xlsx");

const headers = [
  "Destination",
  "State",
  "Best_Travel_Months",
  "Climate_Type",
  "Season_Category",
  "Budget_Level",
  "Interest_Tags",
  "Food_Availability",
  "Transport_Options",
  "Stay_Types",
  "Tourist_Spots",
  "Tour_Guide_Available",
  "Crowd_Type",
];

const rows = [
  {
    Destination: "Varanasi",
    State: "Uttar Pradesh",
    Best_Travel_Months: "October–March",
    Climate_Type: "Humid subtropical; cool dry winters",
    Season_Category: "Peak Oct–Mar; hot Apr–Jun; monsoon Jul–Sep",
    Budget_Level: "low",
    Interest_Tags: "Spirituality, ghats, Ganga aarti, old city walks, silk",
    Food_Availability:
      "Kachori-sabzi mornings, lassi, thandai, street chaat; vegetarian-friendly; try local sweets (malaiyo in season).",
    Transport_Options:
      "Auto-rickshaw and cycle-rickshaw in old lanes; app cabs for station/airport; walking near ghats.",
    Stay_Types: "Guesthouses and small hotels near ghats; mid-range hotels toward Cantonment.",
    Tourist_Spots:
      "Dashashwamedh Ghat, Kashi Vishwanath Temple corridor, Assi Ghat, Manikarnika Ghat (respectful viewing), Ramnagar Fort, Sarnath (day trip)",
    Tour_Guide_Available: "Yes — licensed guides for Sarnath and old city; negotiate rates clearly.",
    Crowd_Type: "High at ghats and festivals; quieter at Assi early morning.",
  },
  {
    Destination: "Jaipur",
    State: "Rajasthan",
    Best_Travel_Months: "November–February",
    Climate_Type: "Semi-arid; hot summers",
    Season_Category: "Pleasant winter peak; scorching Apr–Jun",
    Budget_Level: "mid",
    Interest_Tags: "Heritage, forts, palaces, crafts, photography",
    Food_Availability:
      "Dal baati churma, gatte ki sabzi, kachori, lassi; rooftop restaurants in old city.",
    Transport_Options:
      "App cabs between monuments; auto for short hops; consider hired cab for Amber + Nahargarh same day.",
    Stay_Types: "Haveli stays, boutique hotels, chain hotels near MI Road / C-Scheme.",
    Tourist_Spots:
      "Amber Fort, City Palace, Hawa Mahal, Jantar Mantar, Nahargarh Fort sunset, Albert Hall Museum, Johari Bazaar",
    Tour_Guide_Available: "Yes — audio guides at major sites; private guides for full-day heritage tours.",
    Crowd_Type: "Heavy at Amber and Hawa Mahal mid-day; go early for forts.",
  },
  {
    Destination: "Kochi",
    State: "Kerala",
    Best_Travel_Months: "October–March",
    Climate_Type: "Tropical; heavy monsoon Jun–Aug",
    Season_Category: "Dry pleasant peak; humid year-round",
    Budget_Level: "mid",
    Interest_Tags: "Coastal culture, spice trade history, Kathakali, backwaters gateway",
    Food_Availability:
      "Kerala seafood, appam-stew, karimeen fry, toddy shops (where legal); strong vegetarian sadya options.",
    Transport_Options:
      "Ferry between Ernakulam and Fort Kochi; autos; app cabs; walk Fort Kochi–Mattancherry cluster.",
    Stay_Types: "Boutique stays in Fort Kochi, business hotels in Ernakulam.",
    Tourist_Spots:
      "Chinese fishing nets, St. Francis Church, Dutch Palace Mattancherry, Jewish Town, Kerala Kathakali Centre, Marine Drive (Ernakulam)",
    Tour_Guide_Available: "Yes — walking tours of Fort Kochi; backwater tours booked via licensed operators.",
    Crowd_Type: "Moderate; cruise days can spike near nets.",
  },
  {
    Destination: "Goa",
    State: "Goa",
    Best_Travel_Months: "November–February",
    Climate_Type: "Tropical coastal",
    Season_Category: "Peak winter; monsoon quiet Jun–Sep",
    Budget_Level: "mid",
    Interest_Tags: "Beaches, Portuguese heritage, nightlife, nature",
    Food_Availability:
      "Fish curry rice, vindaloo, bebinca, cafés in Panaji and beach shacks (seasonal).",
    Transport_Options:
      "Rent scooter/bike (license + helmet); app cabs; buses along coast; avoid drunk driving.",
    Stay_Types: "North: lively beach huts and resorts; South: quieter boutique stays; Panaji heritage hotels.",
    Tourist_Spots:
      "Basilica of Bom Jesus Old Goa, Fontainhas Latin Quarter, Aguada Fort, Dudhsagar (monsoon season), Palolem or Agonda (South), Anjuna flea market (seasonal)",
    Tour_Guide_Available: "Yes — Old Goa heritage walks; spice plantation tours inland.",
    Crowd_Type: "Very high Dec–Jan in North Goa; South generally calmer.",
  },
  {
    Destination: "Leh",
    State: "Ladakh",
    Best_Travel_Months: "May–September",
    Climate_Type: "Cold desert; thin air",
    Season_Category: "Roads often closed winter; main season summer",
    Budget_Level: "mid",
    Interest_Tags: "High altitude, monasteries, trekking, landscapes",
    Food_Availability:
      "Tibetan momos, thukpa, butter tea; limited fresh produce; stay hydrated, eat light first days.",
    Transport_Options:
      "Local taxis for Pangong/Nubra (permits required); rent bike only if experienced at altitude.",
    Stay_Types: "Guesthouses in Leh; camps at Pangong (seasonal); book acclimatization nights in Leh first.",
    Tourist_Spots:
      "Leh Palace, Shanti Stupa, Thiksey Monastery, Hemis Monastery, Khardung La (if open), Pangong Lake (permit), Nubra Valley (permit)",
    Tour_Guide_Available: "Yes — mandatory for many restricted areas via registered operators; acclimatize 24–48h.",
    Crowd_Type: "Peak Jul–Aug; carry warm layers even in summer nights.",
  },
  {
    Destination: "Mysuru",
    State: "Karnataka",
    Best_Travel_Months: "October–February",
    Climate_Type: "Moderate; mild winter",
    Season_Category: "Dussehra peak crowds Sep–Oct",
    Budget_Level: "low",
    Interest_Tags: "Palaces, yoga culture nearby, silk, sandalwood",
    Food_Availability:
      "Mysore pak, dosas, thali meals; coffee strong; Devaraja Market snacks.",
    Transport_Options: "Autos, city buses, app cabs; day trip to Srirangapatna by train or cab.",
    Stay_Types: "Heritage stays near palace, mid-range hotels around city center.",
    Tourist_Spots:
      "Mysore Palace, Chamundi Hill, Brindavan Gardens (evening), St. Philomena's Cathedral, Devaraja Market",
    Tour_Guide_Available: "Yes — palace guides; audio tickets often available.",
    Crowd_Type: "Very high during Dussehra; lines at palace on weekends.",
  },
  {
    Destination: "Rishikesh",
    State: "Uttarakhand",
    Best_Travel_Months: "September–November, February–April",
    Climate_Type: "Hill/river valley; monsoon heavy",
    Season_Category: "Avoid peak monsoon for rafting safety",
    Budget_Level: "low",
    Interest_Tags: "Yoga, rafting, temples, hiking gateway to Garhwal",
    Food_Availability:
      "Many cafés (Laxman Jhula area); North Indian and international; lots of vegetarian.",
    Transport_Options:
      "Shared jeeps, autos, walking across bridges; Dehradun Jolly Grant airport ~45km.",
    Stay_Types: "Ashrams, backpacker hostels, riverside resorts upstream.",
    Tourist_Spots:
      "Ram Jhula, Laxman Jhula, Triveni Ghat aarti, Beatles Ashram, Neer Garh waterfall trek, white-water rafting (seasonal operators)",
    Tour_Guide_Available: "Yes — rafting only with licensed outfitters; yoga retreats pre-booked.",
    Crowd_Type: "Weekends busy; international yoga peak seasons crowded.",
  },
  {
    Destination: "Udaipur",
    State: "Rajasthan",
    Best_Travel_Months: "September–March",
    Climate_Type: "Semi-arid; lakes moderate heat",
    Season_Category: "Pleasant winter; hot Mar–Jun",
    Budget_Level: "mid",
    Interest_Tags: "Lakes, palaces, romance, crafts miniature painting",
    Food_Availability:
      "Laal maas (non-veg), dal baati variations, rooftop lake-view dining.",
    Transport_Options: "Autos, app cabs; boat rides on Lake Pichola (ticketed).",
    Stay_Types: "Lake-facing heritage hotels, havelis, budget guesthouses old city.",
    Tourist_Spots:
      "City Palace, Lake Pichola boat ride, Jag Mandir, Saheliyon Ki Bari, Monsoon Palace sunset, Bagore Ki Haveli cultural show",
    Tour_Guide_Available: "Yes — palace and old city walks; fixed-rate boat tickets at ghats.",
    Crowd_Type: "Peak winter evenings at palace; book boat early.",
  },
];

function main() {
  const data = [headers, ...rows.map((r) => headers.map((h) => r[h] ?? ""))];
  const ws = xlsx.utils.aoa_to_sheet(data);
  const wb = xlsx.utils.book_new();
  xlsx.utils.book_append_sheet(wb, ws, "Travel_Data");

  const dir = path.dirname(outPath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  xlsx.writeFile(wb, outPath);
  console.log("Wrote", rows.length, "destination rows →", outPath);
  console.log("Import with:");
  console.log('  npm run import-xlsx -- "' + outPath.replace(/\\/g, "\\\\") + '"');
}

main();
