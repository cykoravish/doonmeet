// Doon Quiz question bank (played in /chat every night at 9 PM IST).
//
// Rules for adding questions:
// - Only facts with a source: the place pages, place guides and community
//   guides on this site (already researched), or a fresh web check. Leave out
//   anything sources disagree on, and anything that goes stale fast (prices,
//   timings, shop names).
// - The first answer is the right one. The server shuffles the options every
//   round, so order here doesn't matter.
// - Wrong answers must be clearly wrong, not "also sort of true".
// - Keep ids stable: past rounds remember which ids they used, so a question
//   isn't repeated for a while. Never reuse an id for a different question.
// - `fact` is shown after the answer is revealed; `link` (optional) points to a
//   page on this site where people can read more.
// - Questions about the same thing share a `link` or a `group`; a night never
//   plays two of them, so one can't give away another's answer.
// - Fun formats (`kind`: guess the place, emoji puzzle, odd one out, which is
//   true) open and close each night. Keep them light, like a friend asking.
// - Keep "which year" questions rare; a night plays at most two.

export type QuizTopic = "places" | "history" | "food" | "city" | "uttarakhand";
export type QuizKind = "clue" | "emoji" | "odd" | "truth";

export interface QuizQuestion {
  id: string;
  topic: QuizTopic;
  q: string;
  correct: string;
  wrong: [string, string, string];
  fact: string;
  link?: string;
  kind?: QuizKind;
  group?: string;
}

function q(
  id: string,
  topic: QuizTopic,
  question: string,
  correct: string,
  wrong: [string, string, string],
  fact: string,
  link?: string
): QuizQuestion {
  return { id, topic, q: question, correct, wrong, fact, link };
}

/** A fun-format question (see the rules above). */
function fun(
  kind: QuizKind,
  id: string,
  topic: QuizTopic,
  question: string,
  correct: string,
  wrong: [string, string, string],
  fact: string,
  link?: string
): QuizQuestion {
  return { ...q(id, topic, question, correct, wrong, fact, link), kind };
}

/** Tags questions about the same thing, so a night plays only one of them. */
function grouped(group: string, question: QuizQuestion): QuizQuestion {
  return { ...question, group };
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  // ---------------------------------------------------------------- Clock Tower
  q("ct-clocks", "places", "How many clocks does Dehradun's Clock Tower (Ghanta Ghar) have?", "6", ["4", "8", "3"], "The tower has six sides, with a clock on each face.", "/places/clock-tower"),
  q("ct-foundation", "history", "Who laid the foundation stone of the Clock Tower in 1948?", "Sarojini Naidu", ["Jawaharlal Nehru", "Indira Gandhi", "Sardar Patel"], "Freedom fighter Sarojini Naidu laid the foundation stone in 1948.", "/places/clock-tower"),
  q("ct-inaugurated", "history", "Who inaugurated the Clock Tower in 1953?", "Lal Bahadur Shastri", ["Sarojini Naidu", "Rajendra Prasad", "Sardar Patel"], "Lal Bahadur Shastri, then Railways Minister, inaugurated it in 1953.", "/places/clock-tower"),
  q("ct-year", "history", "In which year was the Clock Tower finished?", "1953", ["1947", "1935", "1971"], "Work began in 1948 and the tower was finished in 1953.", "/places/clock-tower"),
  q("ct-other-name", "places", "What is another name for Dehradun's Clock Tower?", "Balbir Clock Tower", ["Victoria Tower", "Gandhi Tower", "Doon Minar"], "Lala Sher Singh built it in memory of his father, Lala Balbir Singh.", "/places/clock-tower"),
  q("ct-builder", "history", "Lala Sher Singh built the Clock Tower in memory of whom?", "His father", ["His teacher", "Mahatma Gandhi", "A British officer"], "It remembers his father, Lala Balbir Singh.", "/places/clock-tower"),
  q("ct-local-name", "city", "What do locals call the Clock Tower?", "Ghanta Ghar", ["Ghadi Chowk", "Samay Minar", "Bada Bazaar"], "Ghanta Ghar is the easiest landmark in town for giving directions.", "/places/clock-tower"),
  q("ct-clocks-from", "history", "Local histories say the Clock Tower's original clocks came from which country?", "Switzerland", ["Japan", "Russia", "Brazil"], "Local histories say the first clocks were Swiss.", "/places/clock-tower"),

  // ---------------------------------------------------------------- Rajpur Road
  q("rr-start", "city", "Rajpur Road starts near which landmark?", "Clock Tower", ["ISBT", "Jolly Grant Airport", "Prem Nagar"], "It runs north from the Clock Tower to Rajpur, at the foot of the Mussoorie hills.", "/places/rajpur-road"),
  q("rr-kipling-name", "history", "The Kipling Trail from Rajpur to Mussoorie is named after which writer?", "Rudyard Kipling", ["Ruskin Bond", "Jim Corbett", "R.K. Narayan"], "Rudyard Kipling walked this old bridle path up to Mussoorie.", "/places/rajpur-road"),
  q("rr-kipling-length", "places", "Roughly how long is the Kipling Trail from Rajpur to Mussoorie?", "About 9 km", ["About 2 km", "About 25 km", "About 50 km"], "It's about 9 km uphill and takes most walkers 2 to 3 hours.", "/places/rajpur-road"),
  q("rr-kipling-to", "places", "The Kipling Trail starts in Rajpur. Where does it lead?", "Mussoorie", ["Rishikesh", "Haridwar", "Chakrata"], "Before the motor road, people walked or rode up to Mussoorie on this path.", "/places/rajpur-road"),
  q("rr-kipling-ashram", "places", "The Kipling Trail starts near which ashram in Rajpur?", "Shahanshahi Ashram", ["Parmarth Niketan", "Sabarmati Ashram", "Isha Ashram"], "The trail begins near the Shahanshahi Ashram in Rajpur.", "/places/rajpur-road"),
  q("rr-pacific", "city", "Which mall stands on Rajpur Road at Jakhan?", "Pacific Mall", ["Elante Mall", "Ambience Mall", "Lulu Mall"], "Pacific Mall at Jakhan is one of the busiest spots on Rajpur Road.", "/places/rajpur-road"),

  // ---------------------------------------------------------------- Paltan Bazaar
  q("pb-chaat", "food", "What do locals call the chaat lane in Paltan Bazaar?", "Chaat Gali", ["Khau Gali", "Chandni Chowk", "Masala Lane"], "Dahi bhalla and papdi chaat are the stars here, best in the evening.", "/places/paltan-bazaar"),
  q("pb-where", "city", "Paltan Bazaar, Dehradun's main market, starts at which landmark?", "Clock Tower", ["FRI", "ISBT", "Pacific Mall"], "The bazaar fills the lanes right beside Ghanta Ghar.", "/places/paltan-bazaar"),
  q("pb-rice", "food", "Dehradun is famous for which kind of rice?", "Basmati", ["Sona Masoori", "Jasmine", "Arborio"], "Dehradun basmati is one of the things people shop for in Paltan Bazaar.", "/places/paltan-bazaar"),

  // ---------------------------------------------------------------- FRI
  q("fri-year", "history", "In which year was FRI's grand main building inaugurated?", "1929", ["1857", "1947", "1975"], "The Viceroy, Lord Irwin, inaugurated it in 1929.", "/places/fri"),
  q("fri-road", "city", "FRI (Forest Research Institute) is on which road?", "Chakrata Road", ["Rajpur Road", "Haridwar Road", "Sahastradhara Road"], "It's about 5 to 6 km from the city centre on Chakrata Road.", "/places/fri"),
  q("fri-architect", "history", "Who designed FRI's main building?", "C.G. Blomfield", ["Edwin Lutyens", "Laurie Baker", "Charles Correa"], "C.G. Blomfield mixed Greco-Roman and colonial styles.", "/places/fri"),
  q("fri-guinness", "history", "FRI's main building was once listed by Guinness as the largest building made of what?", "Pure brick", ["Glass", "Marble", "Wood"], "It was listed as the largest purely brick building in the world.", "/places/fri"),
  q("fri-chandbagh", "history", "FRI was first housed at Chand Bagh. What stands there today?", "The Doon School", ["IMA", "ONGC", "Pacific Mall"], "FRI moved to its present estate in the 1920s.", "/places/fri"),
  q("fri-start", "history", "FRI's story starts in 1878 with a school to train whom?", "Forest officers", ["Army officers", "Doctors", "Railway engineers"], "The forest school later became the Imperial Forest Research Institute in 1906.", "/places/fri"),
  q("fri-irwin", "history", "Which Viceroy inaugurated FRI's main building?", "Lord Irwin", ["Lord Curzon", "Lord Mountbatten", "Lord Dalhousie"], "Lord Irwin opened it in 1929.", "/places/fri"),
  q("fri-timber", "places", "FRI's Timber Museum walks you through the life of which tree?", "Deodar", ["Coconut", "Banyan", "Mango"], "The Timber Museum is one of several forestry museums on the campus.", "/places/fri"),

  // ---------------------------------------------------------------- Sahastradhara
  q("sd-meaning", "places", "What does the name Sahastradhara mean?", "Thousand-fold spring", ["Seven rivers", "Golden waterfall", "Cold valley"], "Water drips from the rock in hundreds of tiny streams.", "/places/sahastradhara"),
  q("sd-springs", "places", "Sahastradhara's springs are known for which mineral?", "Sulphur", ["Salt", "Iron", "Gold"], "Locals have long believed a dip in the sulphur water is good for the skin.", "/places/sahastradhara"),
  q("sd-rock", "places", "At Sahastradhara, water drips from ledges of which kind of rock?", "Limestone", ["Marble", "Granite", "Coal"], "The dripping limestone ledges make the hillside feel like it's raining.", "/places/sahastradhara"),

  // ---------------------------------------------------------------- Robber's Cave
  q("rc-local", "places", "What do locals call Robber's Cave?", "Guchhupani", ["Gangajal", "Tapovan", "Kalsi"], "It's a river flowing through a narrow rocky gorge.", "/places/robbers-cave"),
  q("rc-walk", "places", "What do you walk through inside Robber's Cave?", "A cold stream", ["Sand dunes", "Snow", "A dark tunnel with no water"], "Expect ankle to knee-deep water, so wear sandals.", "/places/robbers-cave"),
  q("rc-length", "places", "Roughly how long is Robber's Cave?", "About 600 m", ["About 60 m", "About 6 km", "About 60 km"], "Most people go 200 to 300 m in, up to a small waterfall.", "/places/robbers-cave"),
  q("rc-village", "places", "Robber's Cave is near which village?", "Anarwala", ["Bidholi", "Clement Town", "Raipur"], "It's about 8 km from the city centre.", "/places/robbers-cave"),

  // ---------------------------------------------------------------- Maldevta
  q("md-rivers", "places", "At Maldevta, the Bandal river joins which river?", "Song", ["Yamuna", "Tons", "Asan"], "The valley opens up into fields where the two rivers meet.", "/places/maldevta"),
  q("md-side", "places", "Maldevta is on which side of Dehradun?", "East, via Raipur", ["West, via Prem Nagar", "South, via Clement Town", "North, via Rajpur"], "It's about 13 km from the Clock Tower via Raipur.", "/places/maldevta"),

  // ---------------------------------------------------------------- Asan
  q("as-ramsar", "places", "Which place became Uttarakhand's first Ramsar site?", "Asan Conservation Reserve", ["Nainital Lake", "Tehri Dam", "Bhimtal"], "A Ramsar site is a wetland of international importance.", "/places/asan-barrage"),
  q("as-ramsar-year", "history", "In which year did Asan become a Ramsar site?", "2020", ["2005", "1998", "2012"], "It became Uttarakhand's first Ramsar wetland in 2020.", "/places/asan-barrage"),
  q("as-river", "places", "The Asan river meets which big river near Asan Barrage?", "Yamuna", ["Ganga", "Alaknanda", "Song"], "The reserve runs along the Asan down to where it meets the Yamuna.", "/places/asan-barrage"),
  q("as-birds", "places", "How many bird species have been recorded at the Asan Conservation Reserve?", "More than 300", ["About 20", "About 50", "More than 3,000"], "Winter counts have logged over a hundred species in a single day.", "/places/asan-barrage"),
  q("as-duck", "places", "Which rusty-orange migratory duck visits Asan in winter?", "Ruddy Shelduck", ["Peacock", "Sarus Crane", "Kingfisher"], "Red-crested Pochards arrive in big numbers too.", "/places/asan-barrage"),
  q("as-built", "history", "In which year was the Asan Barrage built?", "1967", ["1947", "1990", "2008"], "Silt behind the barrage slowly turned into marshes that waterbirds love.", "/places/asan-barrage"),
  q("as-season", "places", "When is the best time to see migratory birds at Asan?", "Winter", ["Peak summer", "Monsoon", "Only in April"], "Roughly November to February, early in the morning.", "/places/asan-barrage"),

  // ---------------------------------------------------------------- Khalanga
  q("kh-year", "history", "The Battle of Nalapani at Khalanga was fought in which year?", "1814", ["1857", "1757", "1947"], "The first British assault on the fort was on 31 October 1814.", "/places/khalanga-war-memorial"),
  q("kh-commander", "history", "Who commanded the Gorkha defenders at Khalanga fort?", "Balbhadra Kunwar", ["Prithvi Narayan Shah", "Bhimsen Thapa", "Jung Bahadur Rana"], "He held out with a small force against a much larger army.", "/places/khalanga-war-memorial"),
  q("kh-gillespie", "history", "Which British commander was killed in the first assault on Khalanga?", "Robert Rollo Gillespie", ["Robert Clive", "Lord Cornwallis", "Arthur Wellesley"], "Major-General Gillespie died on 31 October 1814.", "/places/khalanga-war-memorial"),
  q("kh-rare", "history", "What makes the Khalanga War Memorial rare?", "The British also honoured their Gorkha enemies", ["It is made of glass", "It is underwater", "It was built by the Mughals"], "Twin obelisks remember both sides.", "/places/khalanga-war-memorial"),
  q("kh-road", "city", "The Khalanga War Memorial is on which road?", "Sahastradhara Road", ["Rajpur Road", "Chakrata Road", "Haridwar Road"], "It's roughly 5 km from the city centre.", "/places/khalanga-war-memorial"),
  q("kh-war", "history", "The Battle of Nalapani was part of which war?", "Anglo-Nepalese War", ["Battle of Plassey", "Anglo-Sikh War", "First War of Independence"], "Khalanga was the first battle of that war.", "/places/khalanga-war-memorial"),
  q("kh-mela", "city", "Which yearly fair at the Khalanga memorial celebrates Gorkha history?", "Khalanga Mela", ["Jhanda Mela", "Kumbh Mela", "Pushkar Mela"], "It has been running for over four decades.", "/places/khalanga-war-memorial"),

  // ---------------------------------------------------------------- Mussoorie
  q("ms-nickname", "places", "Mussoorie is often called the...", "Queen of the Hills", ["City of Lakes", "Pink City", "Scotland of the East"], "It's the classic day trip from Dehradun.", "/places/mussoorie-mall-road"),
  q("ms-distance", "places", "About how far is Mussoorie from Dehradun?", "About 35 km", ["About 10 km", "About 90 km", "About 150 km"], "Roughly an hour's drive, longer on weekends.", "/places/mussoorie-mall-road"),
  q("ms-christ-church", "history", "Which Mussoorie church, built in 1836, is often called the oldest in the Himalayan region?", "Christ Church", ["St. Paul's Cathedral", "Basilica of Bom Jesus", "Santhome Church"], "It's a little above Mall Road near Library Chowk.", "/places/mussoorie-mall-road"),
  q("ms-ropeway", "places", "The ropeway from Mussoorie's Mall Road goes up to which spot?", "Gun Hill", ["Kempty Falls", "Landour", "Camel's Back"], "Gun Hill gives wide views over the valley.", "/places/mussoorie-mall-road"),
  q("ms-camel", "places", "Camel's Back Road in Mussoorie gets its name from what?", "A rock shaped like a camel's hump", ["A camel market", "A British officer called Camel", "Camel rides on the road"], "It's a quiet walk of about 3 km between Kulri and Library Chowk.", "/places/mussoorie-mall-road"),
  q("ms-young", "history", "Mussoorie grew around a hunting lodge built in 1823 by whom?", "Frederick Young", ["George Everest", "Rudyard Kipling", "Lord Curzon"], "Frederick Young was a British army officer.", "/places/mussoorie-mall-road"),
  q("ms-library", "places", "Library Chowk in Mussoorie is also called...", "Gandhi Chowk", ["Nehru Chowk", "Clock Chowk", "Tibetan Chowk"], "Mall Road runs between Library Chowk and Kulri.", "/places/mussoorie-mall-road"),
  q("ms-landour-depot", "history", "In Mussoorie's early days, a depot for British soldiers came up at...", "Landour", ["Kempty", "Dhanaulti", "Rajpur"], "Landour is still a quiet cantonment area above town.", "/places/mussoorie-mall-road"),
  grouped("ruskin-bond", q("ms-bond-town", "history", "In which part of Mussoorie does author Ruskin Bond live?", "Landour", ["Kulri", "Kempty", "Barlowganj"], "He has lived as a writer in Mussoorie since 1963.")),
  grouped("ruskin-bond", q("ms-bond-home", "history", "What is the name of Ruskin Bond's home in Landour?", "Ivy Cottage", ["Rose Villa", "Hill View", "Pine Lodge"], "He has lived there with his adoptive family for decades.")),
  q("ms-kempty", "places", "Kempty Falls is near which hill town?", "Mussoorie", ["Nainital", "Lansdowne", "Auli"], "It's on the Chakrata road, about 13 to 15 km beyond Mussoorie.", "/places/kempty-falls"),

  // ---------------------------------------------------------------- George Everest
  q("ge-everest", "history", "Mount Everest is named after Sir George Everest. He lived near which town?", "Mussoorie", ["Shimla", "Darjeeling", "Ooty"], "He built his house at Park Estate near Mussoorie in 1832.", "/places/george-everest-house"),
  q("ge-job", "history", "What was Sir George Everest's job in India?", "Surveyor General", ["Viceroy", "Army Chief", "Chief Justice"], "He was Surveyor General of India from 1830 to 1843.", "/places/george-everest-house"),
  q("ge-reopened", "history", "George Everest House reopened after restoration in which year?", "2021", ["1991", "2005", "2025"], "It reopened in December 2021 with a small cartography museum.", "/places/george-everest-house"),
  q("ge-near", "places", "George Everest House is near which area of Mussoorie?", "Hathipaon", ["Kulri", "Landour Bazaar", "Kempty"], "It's about 6 km from Library Chowk.", "/places/george-everest-house"),

  // ---------------------------------------------------------------- Kalsi
  q("ka-emperor", "history", "The rock at Kalsi is carved with the edicts of which emperor?", "Ashoka", ["Akbar", "Chandragupta Maurya", "Harshavardhana"], "The edicts are from the 3rd century BCE.", "/places/kalsi-ashoka-edict"),
  q("ka-script", "history", "In which script are the Kalsi rock edicts written?", "Brahmi", ["Devanagari", "Persian", "Gurmukhi"], "Brahmi is one of the oldest scripts of India.", "/places/kalsi-ashoka-edict"),
  q("ka-rivers", "places", "Kalsi is near the meeting point of which two rivers?", "Yamuna and Tons", ["Ganga and Alaknanda", "Song and Bandal", "Asan and Song"], "Kalsi falls on the road to Chakrata.", "/places/kalsi-ashoka-edict"),
  q("ka-age", "history", "Roughly how old are the Ashoka edicts at Kalsi?", "Over 2,200 years", ["About 200 years", "About 800 years", "About 50 years"], "They date from the 3rd century BCE.", "/places/kalsi-ashoka-edict"),
  q("ka-greek", "history", "One of Ashoka's edicts at Kalsi names kings from which land?", "Greece", ["China", "Egypt", "Japan"], "One inscription mentions Greek kings of that time.", "/places/kalsi-ashoka-edict"),

  // ---------------------------------------------------------------- Chakrata / Nag Tibba / Tiger Falls
  q("ch-cantonment", "history", "Chakrata grew as what kind of town under the British?", "An army cantonment", ["A tea estate", "A sea port", "A coal mining town"], "It still has the calm feel of an army town.", "/places/chakrata"),
  q("ch-tiger", "places", "Tiger Falls is near which hill town?", "Chakrata", ["Mussoorie", "Rishikesh", "Lansdowne"], "It's often called one of the highest direct waterfalls in India.", "/places/tiger-falls"),
  q("ch-route", "places", "On the drive from Dehradun to Chakrata, which town do you pass?", "Kalsi", ["Rishikesh", "Haridwar", "Doiwala"], "The road goes via Vikasnagar and Kalsi.", "/places/chakrata"),
  q("nt-base", "places", "What is the usual base village for the Nag Tibba trek?", "Pantwari", ["Pantnagar", "Rajpur", "Dhanaulti"], "Most people do Nag Tibba as an overnight trip.", "/places/nag-tibba"),
  q("nt-temple", "places", "Which small temple do trekkers pass on the way up Nag Tibba?", "Nag Devta temple", ["Kedarnath temple", "Jagannath temple", "Somnath temple"], "The trail climbs through forest to open camping grounds near the top.", "/places/nag-tibba"),

  // ---------------------------------------------------------------- Malsi / Rajaji
  q("ml-zoo", "places", "Malsi Deer Park is now officially called...", "Dehradun Zoo", ["Doon Safari Park", "Rajaji Zoo", "Himalayan Bird Park"], "It was renamed Dehradun Zoo in 2015, but locals still say Malsi.", "/places/malsi-deer-park"),
  q("ml-start", "history", "Malsi Deer Park started as a small forest awareness centre in which year?", "1976", ["1947", "2001", "2015"], "It began with a handful of deer, a goral and some birds.", "/places/malsi-deer-park"),
  q("ml-road", "places", "Malsi Deer Park is on the road to...", "Mussoorie", ["Haridwar", "Chakrata", "Rishikesh"], "It's about 10 km from the city.", "/places/malsi-deer-park"),
  q("rj-animal", "places", "Rajaji National Park is best known for which wild animal?", "Asian elephants", ["One-horned rhinos", "Lions", "Snow leopards"], "Leopards, deer and a few tigers live here too.", "/places/rajaji-national-park"),
  q("rj-tiger", "history", "Rajaji was declared a tiger reserve in which year?", "2015", ["1983", "1995", "2022"], "The park itself was formed in 1983.", "/places/rajaji-national-park"),
  q("rj-chilla", "places", "Which Rajaji zone near Haridwar is the most popular for jeep safaris?", "Chilla", ["Kempty", "Malsi", "Asan"], "It gives a good chance of spotting elephants.", "/places/rajaji-national-park"),
  q("rj-closed", "places", "Rajaji National Park closes to visitors during which season?", "Monsoon", ["Winter", "Spring", "It never closes"], "It's usually open from mid-November to mid-June.", "/places/rajaji-national-park"),
  q("rj-formed", "history", "Rajaji National Park was formed in 1983 by joining how many sanctuaries?", "Three", ["Two", "Five", "Ten"], "Rajaji, Motichur and Chilla were joined together.", "/places/rajaji-national-park"),

  // ---------------------------------------------------------------- Temples & monasteries
  q("mr-where", "places", "Mindrolling Monastery is in which part of Dehradun?", "Clement Town", ["Rajpur", "Prem Nagar", "Raipur"], "It's one of the calmest places in the city.", "/places/mindrolling-monastery"),
  q("mr-stupa-year", "history", "Mindrolling's Great Stupa was inaugurated in which year?", "2002", ["1965", "1947", "2020"], "It's often called one of the tallest stupas in the world.", "/places/mindrolling-monastery"),
  q("mr-school", "history", "Mindrolling is a main monastery of which school of Tibetan Buddhism?", "Nyingma", ["Gelug", "Kagyu", "Sakya"], "The monastery was set up in Dehradun in 1965.", "/places/mindrolling-monastery"),
  q("mr-stupa", "places", "The huge Great Stupa in Dehradun is part of which monastery?", "Mindrolling Monastery", ["Hemis Monastery", "Tawang Monastery", "Rumtek Monastery"], "Photos are usually fine outside, but not inside the main prayer hall.", "/places/mindrolling-monastery"),
  q("tk-god", "places", "Tapkeshwar Temple is dedicated to which god?", "Lord Shiva", ["Lord Vishnu", "Lord Hanuman", "Lord Ganesha"], "Water drips from the cave roof onto the Shivling.", "/places/tapkeshwar-temple"),
  q("tk-name", "places", "The name Tapkeshwar comes from 'tapakna'. What does it mean?", "To drip", ["To shine", "To climb", "To pray"], "Water keeps dripping from the rock ceiling onto the Shivling.", "/places/tapkeshwar-temple"),
  q("tk-drona", "history", "Local belief links Tapkeshwar's cave to which Mahabharata figure?", "Guru Dronacharya", ["Bhishma", "Karna", "Arjuna"], "That's why it's also called Drona Cave.", "/places/tapkeshwar-temple"),
  q("tk-area", "city", "Tapkeshwar Temple is in which area?", "Garhi Cantt", ["Clement Town", "Raipur", "Rajpur"], "A small river flows right next to the temple.", "/places/tapkeshwar-temple"),
  q("pk-donation", "places", "What is unusual about Prakasheshwar Mahadev Temple on the Mussoorie road?", "It doesn't accept donations", ["It is underground", "It opens once a year", "It has no idol"], "Visitors are usually offered prasad, often with tea.", "/places/prakasheshwar-mahadev-temple"),
  q("pk-colour", "places", "Prakasheshwar Mahadev Temple near Kuthal Gate is famous for which colours?", "Red and white", ["Blue and yellow", "Black and gold", "Green and orange"], "You can't miss it on the drive up to Mussoorie.", "/places/prakasheshwar-mahadev-temple"),

  // ---------------------------------------------------------------- Guru Ram Rai & the city's name
  q("gr-dera", "history", "The 'Dehra' in Dehradun comes from what?", "Guru Ram Rai's dera (camp)", ["A river called Dehra", "A British officer's name", "A Mughal fort"], "Guru Ram Rai set up his camp in the valley in the 1670s.", "/places/guru-ram-rai-darbar-sahib"),
  q("gr-father", "history", "Guru Ram Rai was the eldest son of which Sikh Guru?", "Guru Har Rai", ["Guru Nanak Dev", "Guru Gobind Singh", "Guru Arjan Dev"], "Guru Har Rai was the seventh Sikh Guru.", "/places/guru-ram-rai-darbar-sahib"),
  q("gr-decade", "history", "In which decade did Guru Ram Rai set up his camp in the Doon valley?", "1670s", ["1470s", "1870s", "1950s"], "The city grew around his dera.", "/places/guru-ram-rai-darbar-sahib"),
  q("gr-jhanda-when", "history", "When does the Jhanda Mela begin each year?", "Five days after Holi", ["On Diwali", "On Independence Day", "On New Year's Day"], "A new flag is raised at the Darbar Sahib in front of huge crowds.", "/places/guru-ram-rai-darbar-sahib"),
  q("gr-jhanda-where", "city", "Where is the Jhanda Mela held?", "Guru Ram Rai Darbar Sahib", ["FRI campus", "Parade Ground", "Mindrolling Monastery"], "It marks Guru Ram Rai's arrival in the valley.", "/places/guru-ram-rai-darbar-sahib"),
  q("gr-style", "history", "The Darbar Sahib's domes and minarets show the influence of which style?", "Mughal", ["Gothic", "Chinese", "Greek"], "Its walls are also covered in old painted murals.", "/places/guru-ram-rai-darbar-sahib"),

  // ---------------------------------------------------------------- Food
  q("fd-elloras", "food", "On which road did Elloras Melting Moments, the famous old bakery, open in 1953?", "Rajpur Road", ["Chakrata Road", "Haridwar Road", "Saharanpur Road"], "Their rusk and plum cake have been loved for generations.", "/communities/doon-foodies"),
  q("fd-rusk", "food", "Which bakery item does almost everyone carry home from Dehradun?", "Rusk", ["Croissant", "Bagel", "Pretzel"], "Mornings in Doon start with chai and rusk.", "/communities/doon-foodies"),
  q("fd-kafuli", "food", "Kafuli, a Garhwali dish, is mainly made of what?", "Spinach and fenugreek leaves", ["Paneer", "Chicken", "Rice flour"], "It's a thick green curry.", "/communities/doon-foodies"),
  q("fd-garhwali", "food", "Which of these is a traditional Garhwali dish?", "Gahat ki dal", ["Dhokla", "Idli", "Pav bhaji"], "Kafuli and jhangora ki kheer are Garhwali favourites too.", "/communities/doon-foodies"),
  q("fd-jhangora", "food", "Jhangora ki kheer is a traditional dish from which region?", "Garhwal", ["Kerala", "Gujarat", "Bengal"], "Many pahadi thalis come with jhangora kheer.", "/communities/doon-foodies"),
  grouped("pahadi-sweets", q("fd-sweets", "food", "Bal mithai and arsa are pahadi...", "Sweets", ["Pickles", "Breads", "Drinks"], "Don't leave Uttarakhand without trying them.", "/communities/doon-foodies")),
  q("fd-thukpa", "food", "Thukpa, popular on Rajpur Road, is a Tibetan...", "Noodle soup", ["Sweet", "Rice cake", "Tea"], "Momos and thukpa are a Rajpur Road favourite.", "/places/rajpur-road"),

  // ---------------------------------------------------------------- City life
  q("cy-vikram", "city", "In Dehradun, what is a 'Vikram'?", "A shared three-wheeler", ["A city bus", "A cycle rickshaw", "A train"], "Vikrams run on fixed routes and fit about six people.", "/communities/doon-general"),
  grouped("rain", q("cy-rain", "city", "Which months bring Dehradun most of its rain?", "July and August", ["December and January", "March and April", "October and November"], "The city gets around 2,000 mm of rain a year.", "/communities/doon-general")),
  grouped("rain", q("cy-rain-total", "city", "About how much rain does Dehradun get in a year?", "Around 2,000 mm", ["Around 200 mm", "Around 500 mm", "Around 10,000 mm"], "Most of it falls in July and August.", "/communities/doon-general")),
  q("cy-itpark", "city", "Dehradun's IT Park is on which road?", "Sahastradhara Road", ["Rajpur Road", "Chakrata Road", "Haridwar Road"], "STPI opened a new startup facility there in October 2026.", "/communities/doon-tech-hub"),
  q("cy-university", "city", "Which of these universities is in Dehradun?", "UPES", ["Jadavpur University", "BHU", "Anna University"], "Graphic Era, DIT University and Uttaranchal University are here too.", "/communities/doon-tech-hub"),
  q("cy-stadium", "city", "Dehradun's international cricket stadium is in which area?", "Raipur", ["Clement Town", "Rajpur", "Prem Nagar"], "It's the home ground of the Uttarakhand team.", "/communities/doon-sports-club"),
  q("cy-stadium-teams", "history", "Which two teams played the first international matches at Dehradun's cricket stadium in 2018?", "Afghanistan and Bangladesh", ["India and Pakistan", "England and Australia", "Sri Lanka and New Zealand"], "It was a T20 series in June 2018.", "/communities/doon-sports-club"),
  q("cy-icerink", "city", "Maharana Pratap Sports College in Raipur has a rare sports facility for India. What is it?", "An ice rink", ["A ski slope", "A surfing pool", "A Formula 1 track"], "The rink was renovated and reopened in 2025.", "/communities/doon-sports-club"),
  grouped("vasantotsav", q("cy-vasantotsav", "city", "What is Vasantotsav in Dehradun?", "A spring flower show", ["A car rally", "A film festival", "A food delivery app"], "It's held every spring at Lok Bhavan.", "/communities/doon-arts-culture")),
  grouped("vasantotsav", q("cy-lokbhavan", "city", "Vasantotsav is held at Lok Bhavan, which was earlier called...", "Raj Bhawan", ["Rashtrapati Bhavan", "Vidhan Sabha", "Town Hall"], "The 2026 edition ran for three days at the end of February.", "/communities/doon-arts-culture")),
  q("cy-valley-words", "city", "Valley of Words in Dehradun is a festival of...", "Literature and arts", ["Cars", "Fireworks", "Cricket"], "It brings writers, talks, theatre and music to the city.", "/communities/doon-arts-culture"),
  q("cy-mussoorie-climb", "city", "Cyclists love the climb from the Clock Tower to Mussoorie. About how long is it?", "About 22 km", ["About 5 km", "About 60 km", "About 100 km"], "It has roughly 1,400 metres of climbing.", "/communities/doon-sports-club"),
  q("cy-winter-night", "city", "On winter nights in Dehradun city, temperatures drop to around...", "5 °C", ["-15 °C", "20 °C", "30 °C"], "It rarely freezes in the city, but pack a proper jacket.", "/communities/doon-general"),

  // ---------------------------------------------------------------- Institutions
  grouped("ima", q("in-ima", "history", "The Indian Military Academy (IMA) in Dehradun was set up in which year?", "1932", ["1947", "1905", "1962"], "IMA was established on 10 December 1932.")),
  grouped("ima", q("in-ima-chetwode", "history", "The plan for IMA came from a committee chaired by which general?", "Sir Philip Chetwode", ["Sam Manekshaw", "K.M. Cariappa", "Lord Kitchener"], "The committee recommended an academy in Dehradun in 1931.")),
  grouped("doon-school", q("in-doon-year", "history", "The Doon School was founded in which year?", "1935", ["1885", "1950", "1971"], "It stands on the old Chand Bagh estate.")),
  grouped("doon-school", q("in-doon-founder", "history", "Who founded The Doon School?", "Satish Ranjan Das", ["Rabindranath Tagore", "Madan Mohan Malaviya", "Syed Ahmad Khan"], "The school opened in 1935.")),
  grouped("doon-hq", q("in-ongc", "city", "Which big oil company has its headquarters in Dehradun?", "ONGC", ["Indian Oil", "BPCL", "Reliance"], "ONGC's headquarters is in Dehradun; its registered office is in New Delhi.")),
  grouped("doon-hq", q("in-survey", "history", "Which national mapping organisation is headquartered in Dehradun?", "Survey of India", ["ISRO", "IMD", "Census of India"], "Dehradun is the headquarters of the Surveyor General of India.")),
  grouped("doon-hq", q("in-wii", "city", "The Wildlife Institute of India, set up in 1982, is in which area of Dehradun?", "Chandrabani", ["Rajpur", "Raipur", "Prem Nagar"], "It trains people and does research on wildlife conservation.")),
  q("in-iip", "history", "The Indian Institute of Petroleum moved to Dehradun from which city in 1964?", "New Delhi", ["Mumbai", "Kolkata", "Chennai"], "It's a CSIR lab at Mohkampur, East Dehradun."),
  q("in-wadia", "city", "What does the Wadia Institute in Dehradun study?", "Himalayan geology", ["Ocean life", "Desert plants", "Space rockets"], "It's an autonomous institute under India's science department."),
  q("in-airport", "city", "Dehradun's Jolly Grant Airport was renamed after which leader in 2018?", "Atal Bihari Vajpayee", ["Indira Gandhi", "Sardar Patel", "Lal Bahadur Shastri"], "Most people still call it Jolly Grant."),

  // ---------------------------------------------------------------- Uttarakhand
  grouped("uk-formation", q("uk-formed", "uttarakhand", "On which date was Uttarakhand formed?", "9 November 2000", ["15 August 1947", "26 January 1950", "1 April 2005"], "That's why Uttarakhand celebrates its foundation day on 9 November.")),
  grouped("uk-formation", q("uk-old-name", "uttarakhand", "What was Uttarakhand called when it was formed?", "Uttaranchal", ["Devbhoomi", "Garhwal Pradesh", "Himachal"], "The name changed to Uttarakhand in January 2007.")),
  grouped("uk-formation", q("uk-rename", "uttarakhand", "In which year did Uttaranchal officially become Uttarakhand?", "2007", ["2000", "2003", "2014"], "The new name took effect on 1 January 2007.")),
  grouped("uk-formation", q("uk-from", "uttarakhand", "Uttarakhand was carved out of which state?", "Uttar Pradesh", ["Himachal Pradesh", "Bihar", "Punjab"], "It became India's 27th state.")),
  grouped("uk-formation", q("uk-27th", "uttarakhand", "When it was formed in 2000, Uttarakhand was India's ___ state.", "27th", ["20th", "29th", "35th"], "It was formed on 9 November 2000.")),
  grouped("uk-capital", q("uk-summer-capital", "uttarakhand", "Which place was declared Uttarakhand's summer capital in 2020?", "Gairsain", ["Mussoorie", "Nainital", "Almora"], "Dehradun is the temporary (interim) capital.")),
  grouped("uk-capital", q("uk-capital-type", "uttarakhand", "What kind of capital of Uttarakhand is Dehradun?", "Temporary (interim) capital", ["Winter-only capital", "Tourist capital", "Not a capital at all"], "Dehradun became the temporary capital when the state was formed in 2000.")),
  grouped("uk-capital", q("uk-gairsain-district", "uttarakhand", "Gairsain is in which district?", "Chamoli", ["Dehradun", "Nainital", "Haridwar"], "It was dreamt of as the capital during the statehood movement.")),
  grouped("uk-symbols", q("uk-bird", "uttarakhand", "What is the state bird of Uttarakhand?", "Himalayan Monal", ["Peacock", "Sparrow", "Hornbill"], "Its scientific name is Lophophorus impejanus.")),
  grouped("uk-symbols", q("uk-animal", "uttarakhand", "What is the state animal of Uttarakhand?", "Alpine Musk Deer", ["Snow Leopard", "Tiger", "Elephant"], "The other state symbols: Himalayan Monal (bird), Brahma Kamal (flower), Buransh (tree).")),
  grouped("uk-symbols", q("uk-flower", "uttarakhand", "What is the state flower of Uttarakhand?", "Brahma Kamal", ["Lotus", "Rose", "Marigold"], "Its scientific name is Saussurea obvallata.")),
  grouped("uk-symbols", q("uk-tree", "uttarakhand", "What is the state tree of Uttarakhand?", "Buransh", ["Banyan", "Neem", "Peepal"], "Buransh is a kind of rhododendron.")),
  grouped("uk-symbols", q("uk-buransh", "uttarakhand", "Buransh, Uttarakhand's state tree, is a kind of...", "Rhododendron", ["Pine", "Bamboo", "Coconut palm"], "It was made a protected tree to stop people cutting it for firewood.")),
  grouped("uk-unesco", q("uk-nanda-devi", "uttarakhand", "Nanda Devi, one of India's highest peaks, is in which state?", "Uttarakhand", ["Sikkim", "Himachal Pradesh", "Ladakh"], "It's about 7,817 m tall.")),
  grouped("uk-unesco", q("uk-valley-flowers", "uttarakhand", "Which Uttarakhand park is a UNESCO World Heritage Site along with Nanda Devi?", "Valley of Flowers", ["Jim Corbett", "Rajaji", "Asan"], "Nanda Devi was listed in 1988 and the Valley of Flowers was added in 2005.")),
  grouped("uk-unesco", q("uk-vof-district", "uttarakhand", "The Valley of Flowers is in which district?", "Chamoli", ["Dehradun", "Udham Singh Nagar", "Haridwar"], "It's part of a UNESCO World Heritage Site.")),
  grouped("corbett", q("uk-corbett", "uttarakhand", "Jim Corbett National Park was set up in 1936 mainly to protect which animal?", "Bengal tiger", ["Asian elephant", "Snow leopard", "One-horned rhino"], "It's one of the oldest national parks in the country.")),
  q("uk-phool-dei", "uttarakhand", "During the spring festival Phool Dei, children scatter what on doorsteps?", "Flowers", ["Rice", "Coins", "Colours"], "They visit homes and receive gifts in return."),
  q("uk-harela", "uttarakhand", "The festival of Harela welcomes which season?", "Monsoon", ["Winter", "Autumn", "Peak summer"], "Fresh sprouts are cut and worn as a symbol of good luck and greenery."),
  q("uk-igas", "uttarakhand", "Egaas (Igas) Bagwal is known as the hills' second...", "Diwali", ["Holi", "Eid", "Christmas"], "It falls about 11 days after Diwali."),
  q("uk-ghughutia", "uttarakhand", "Ghughutia is a traditional festival of which region of Uttarakhand?", "Kumaon", ["Garhwal only", "Jaunsar", "Terai"], "It's celebrated around Makar Sankranti."),

  // ================================================================ Fun formats
  // ---------------------------------------------------------------- Guess the place
  fun("clue", "fn-clue-ghanta", "places", "Guess the place: six faces, six clocks, and the spot every auto driver knows.", "Clock Tower", ["Pacific Mall", "FRI", "ISBT"], "Ghanta Ghar is the easiest way to give directions in Doon.", "/places/clock-tower"),
  fun("clue", "fn-clue-fri", "places", "Guess the place: a giant red-brick building, huge lawns, and a Bollywood college in Student of the Year.", "FRI", ["The Doon School", "IMA", "Pacific Mall"], "FRI's campus played a college in Student of the Year and in its sequel too.", "/places/fri"),
  fun("clue", "fn-clue-robbers", "places", "Guess the place: wear sandals, because you walk through a cold stream inside a narrow rocky gorge.", "Robber's Cave", ["Clock Tower", "Mindrolling Monastery", "Paltan Bazaar"], "Locals call it Guchhupani.", "/places/robbers-cave"),
  fun("clue", "fn-clue-sahastra", "places", "Guess the place: water drips from limestone ledges, and the springs smell a little of sulphur.", "Sahastradhara", ["Robber's Cave", "Asan Barrage", "Kempty Falls"], "The name means 'thousand-fold spring'.", "/places/sahastradhara"),
  fun("clue", "fn-clue-tapkeshwar", "places", "Guess the place: a Shiva temple in a cave, where water keeps dripping onto the Shivling.", "Tapkeshwar Temple", ["Prakasheshwar Mahadev Temple", "Mindrolling Monastery", "Guru Ram Rai Darbar Sahib"], "'Tapakna' means to drip, and that's where the name comes from.", "/places/tapkeshwar-temple"),
  fun("clue", "fn-clue-asan", "places", "Guess the place: Uttarakhand's first Ramsar site, packed with ducks every winter.", "Asan Conservation Reserve", ["Malsi Deer Park", "Maldevta", "Robber's Cave"], "More than 300 bird species have been recorded there.", "/places/asan-barrage"),
  fun("clue", "fn-clue-kalsi", "places", "Guess the place: a big rock carrying an emperor's messages, written over 2,200 years ago.", "Kalsi", ["Chakrata", "Mussoorie", "Rajpur"], "The edicts of Emperor Ashoka are carved there in Brahmi script.", "/places/kalsi-ashoka-edict"),
  fun("clue", "fn-clue-mindrolling", "places", "Guess the place: a huge stupa, quiet gardens and monks in maroon robes, in Clement Town.", "Mindrolling Monastery", ["Tapkeshwar Temple", "FRI", "Guru Ram Rai Darbar Sahib"], "Its Great Stupa was inaugurated in 2002.", "/places/mindrolling-monastery"),
  fun("clue", "fn-clue-khalanga", "places", "Guess the place: twin memorials where the British also honoured the Gorkhas who fought them.", "Khalanga War Memorial", ["IMA", "Clock Tower", "Guru Ram Rai Darbar Sahib"], "It remembers the Battle of Nalapani, 1814.", "/places/khalanga-war-memorial"),

  // ---------------------------------------------------------------- Emoji puzzles
  fun("emoji", "fn-emoji-malsi", "places", "Emoji puzzle: 🦌 + 🌳 + on the Mussoorie road = ?", "Malsi Deer Park", ["Rajaji National Park", "Asan Barrage", "FRI"], "It's officially Dehradun Zoo now, but everyone still says Malsi.", "/places/malsi-deer-park"),
  fun("emoji", "fn-emoji-kipling", "places", "Emoji puzzle: 🚶 + ⛰️ + 📚 (a famous writer), from Rajpur up to Mussoorie = ?", "Kipling Trail", ["Camel's Back Road", "Nag Tibba trek", "Mall Road"], "About 9 km uphill on an old bridle path. Carry water!", "/places/rajpur-road"),
  fun("emoji", "fn-emoji-rajaji", "places", "Emoji puzzle: 🐘🐘 + 🚙 safari near Haridwar = ?", "Rajaji National Park", ["Asan Barrage", "Malsi Deer Park", "Valley of Flowers"], "Its Chilla zone is the favourite for jeep safaris.", "/places/rajaji-national-park"),
  fun("emoji", "fn-emoji-beatles", "uttarakhand", "Emoji puzzle: 🎸🇬🇧 + 🧘 + 1968 = which Uttarakhand town?", "Rishikesh", ["Mussoorie", "Nainital", "Haridwar"], "The Beatles came for a meditation course at Maharishi Mahesh Yogi's ashram and wrote many songs there. The ashram is now open as the Beatles Ashram."),
  fun("emoji", "fn-emoji-litchi", "food", "Emoji puzzle: 🔴 + sweet, juicy, rose-scented + old Dalanwala gardens. Which fruit is Doon famous for?", "Litchi", ["Apple", "Kiwi", "Pineapple"], "The rose-scented litchi is Dehradun's best-known kind. Dalanwala's bungalows once had litchi orchards everywhere."),

  // ---------------------------------------------------------------- Odd one out
  fun("odd", "fn-odd-mussoorie", "places", "Odd one out: which of these is NOT in Mussoorie?", "Robber's Cave", ["Gun Hill", "Camel's Back Road", "Library Chowk"], "Robber's Cave is down in Dehradun, near Anarwala.", "/places/mussoorie-mall-road"),
  fun("odd", "fn-odd-dehradun", "places", "Odd one out: which of these is NOT in Dehradun city?", "Kempty Falls", ["Clock Tower", "Paltan Bazaar", "FRI"], "Kempty Falls is on the Chakrata road, beyond Mussoorie.", "/places/kempty-falls"),
  grouped("char-dham", fun("odd", "fn-odd-chardham", "uttarakhand", "Odd one out: which is NOT one of Uttarakhand's Char Dham?", "Amarnath", ["Kedarnath", "Badrinath", "Gangotri"], "The four are Yamunotri, Gangotri, Kedarnath and Badrinath. Amarnath is in Kashmir.")),
  grouped("prayag", fun("odd", "fn-odd-prayag", "uttarakhand", "Odd one out: which is NOT one of the Panch Prayag, the five river meeting points?", "Prayagraj", ["Devprayag", "Rudraprayag", "Karnaprayag"], "The five are Vishnuprayag, Nandprayag, Karnaprayag, Rudraprayag and Devprayag. Prayagraj is in Uttar Pradesh.")),
  grouped("pahadi-sweets", fun("odd", "fn-odd-sweets", "food", "Odd one out: which is NOT a pahadi sweet?", "Rasgulla", ["Bal mithai", "Singori", "Arsa"], "Rasgulla comes from the east of India. The other three are proper pahadi mithai.")),
  grouped("doon-hq", fun("odd", "fn-odd-hq", "city", "Odd one out: which of these is NOT based in Dehradun?", "ISRO", ["ONGC", "Survey of India", "Wildlife Institute of India"], "ISRO's headquarters is in Bengaluru.")),
  grouped("uk-symbols", fun("odd", "fn-odd-symbols", "uttarakhand", "Odd one out: which is NOT a state symbol of Uttarakhand?", "Peacock", ["Himalayan Monal", "Brahma Kamal", "Buransh"], "Monal is the state bird, Brahma Kamal the flower and Buransh the tree. The peacock is India's national bird.")),

  // ---------------------------------------------------------------- Which one is true?
  fun("truth", "fn-truth-clock", "places", "Only one of these is true about the Clock Tower. Which one?", "It has six clocks", ["It has twelve clocks", "The Mughals built it", "It was finished in 1990"], "Six sides, one clock on each. It was finished in 1953.", "/places/clock-tower"),
  fun("truth", "fn-truth-fri", "places", "Only one of these is true about FRI's main building. Which one?", "Guinness once listed it as the largest pure brick building", ["It's made of white marble", "It was built after 2000", "It's mostly underground"], "Lord Irwin inaugurated it in 1929.", "/places/fri"),
  fun("truth", "fn-truth-robbers", "places", "Only one of these is true about Robber's Cave. Which one?", "A stream flows right through it", ["It's a dry desert cave", "It's in Mussoorie town", "It's a man-made tunnel"], "Expect ankle to knee-deep water inside.", "/places/robbers-cave"),

  // ---------------------------------------------------------------- Stories, food and pahadi life
  grouped("ruskin-bond", q("fn-room-roof", "history", "Ruskin Bond's first novel is about Rusty, a teenager in Dehradun. What's it called?", "The Room on the Roof", ["Five Point Someone", "Malgudi Days", "The Jungle Book"], "He wrote it at just 17, and it won the John Llewellyn Rhys Prize in 1957.")),
  q("fn-grey-hair", "city", "Old-timers called Dehradun the city of grey hair and...", "Green hedges", ["Golden fields", "Blue lakes", "Red roofs"], "Calm streets and a mild climate made it a favourite with retired people. Some called it a pensioners' paradise."),
  q("fn-valley-rivers", "city", "The Doon valley sits between which two big rivers?", "Ganga and Yamuna", ["Sutlej and Beas", "Brahmaputra and Teesta", "Narmada and Tapti"], "The Yamuna runs on the west side and the Ganga on the east. Every stream in the valley ends up in one of them."),
  q("fn-rispana", "city", "Which two small rivers flow through Dehradun city and meet at Mothrowala?", "Rispana and Bindal", ["Song and Asan", "Yamuna and Tons", "Alaknanda and Bhagirathi"], "The Bindal starts from springs at the foot of the Mussoorie ridge."),
  q("fn-sikdar", "history", "Which Indian mathematician's calculations showed that Peak XV (Everest) was the highest mountain in the world?", "Radhanath Sikdar", ["Srinivasa Ramanujan", "Aryabhata", "C.V. Raman"], "He was chief computer of the Great Trigonometrical Survey, the survey George Everest once led."),
  q("fn-rimc", "history", "RIMC, Dehradun's famous military school, was opened in 1922 by whom?", "The Prince of Wales", ["Mahatma Gandhi", "Lord Mountbatten", "Queen Victoria"], "It began as the Prince of Wales Royal Indian Military College and got its new name in 1947."),
  q("fn-fri-film", "city", "Which Bollywood film used FRI's campus as its college?", "Student of the Year", ["3 Idiots", "Sholay", "Lagaan"], "The sequel shot there too, with FRI playing 'Saint Teresa's'.", "/places/fri"),
  q("fn-lachhiwala", "places", "Lachhiwala, the forest picnic spot with shallow pools, is near which town?", "Doiwala", ["Vikasnagar", "Chakrata", "Mussoorie"], "It's on the Haridwar side, about 22 km from Dehradun, and run by the Forest Department."),
  q("fn-kafal", "uttarakhand", "In the hills' sad folk tale, a bird sings 'Kafal pako, mi ni chakho'. What does it mean?", "The kafal is ripe, but I never tasted it", ["The rain is here, let's dance", "The milk is boiling over", "Winter is finally over"], "A mother wrongly blamed her daughter for eating the kafal. In the story, both became birds, and you still hear the call when kafal ripens."),
  q("fn-pisyu-loon", "food", "In pahadi homes, 'pisyu loon' is a hand-ground, flavoured...", "Salt", ["Sugar", "Tea", "Ghee"], "It's ground on a sil-batta with things like green garlic, coriander or bhang seeds."),
  grouped("pahadi-sweets", q("fn-singori", "food", "The pahadi sweet singori comes wrapped in which leaf?", "Maalu leaf", ["Banana leaf", "Paan leaf", "Teak leaf"], "Sweet khoya is shaped into a little cone inside the leaf, which adds its own smell.")),
  grouped("pahadi-sweets", q("fn-bal-mithai", "food", "Bal mithai, the brown fudge covered in tiny white sugar balls, is the pride of which town?", "Almora", ["Haridwar", "Roorkee", "Rishikesh"], "It's made from roasted khoya.")),
  q("fn-bhula", "uttarakhand", "In Garhwali, if someone calls you 'bhula', what are you to them?", "Younger brother", ["Uncle", "Grandfather", "Boss"], "A younger sister is 'bhuli', and an elder sister is 'didi'."),
  grouped("prayag", q("fn-devprayag", "uttarakhand", "At Devprayag, which two rivers meet and become the Ganga?", "Alaknanda and Bhagirathi", ["Yamuna and Tons", "Song and Asan", "Sutlej and Beas"], "Devprayag is the last of the Panch Prayag.")),
  q("fn-tehri", "uttarakhand", "Which is the tallest dam in India?", "Tehri Dam", ["Bhakra Nangal Dam", "Sardar Sarovar Dam", "Hirakud Dam"], "It's about 260 m tall, on the Bhagirathi river."),
  q("fn-roopkund", "uttarakhand", "Roopkund, a high lake in Chamoli, is nicknamed the lake of...", "Skeletons", ["Flowers", "Fireflies", "Swans"], "Hundreds of old human bones lie around it. A forest guard came across them in 1942."),
  grouped("corbett", q("fn-corbett-book", "uttarakhand", "Jim Corbett, born in Nainital, wrote which famous book in 1944?", "Man-Eaters of Kumaon", ["The Jungle Book", "Wings of Fire", "Train to Pakistan"], "It has never gone out of print since 1944.")),
  q("fn-pantnagar", "uttarakhand", "India's first agricultural university opened in 1960 in which Uttarakhand town?", "Pantnagar", ["Roorkee", "Almora", "Pithoragarh"], "Jawaharlal Nehru inaugurated it on 17 November 1960."),
  grouped("char-dham", q("fn-chardham-start", "uttarakhand", "The Char Dham yatra traditionally starts at which shrine?", "Yamunotri", ["Badrinath", "Kedarnath", "Gangotri"], "The usual order: Yamunotri, Gangotri, Kedarnath and then Badrinath.")),
];
