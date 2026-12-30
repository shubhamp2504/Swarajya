import type { Fort, Text } from "./types";
export type { Fort, Lang, Text } from "./types";

const t = (en: string, mr: string): Text => ({ en, mr });
const pune = t("Pune", "पुणे");
const raigad = t("Raigad", "रायगड");
const kolhapur = t("Kolhapur", "कोल्हापूर");
const sindhudurg = t("Sindhudurg", "सिंधुदुर्ग");
const shivaji = t("Chhatrapati Shivaji Maharaj", "छत्रपती शिवाजी महाराज");
const kanhoji = t("Admiral Kanhoji Angre", "सरखेल कान्होजी आंग्रे");
const source = (label: string, url: string) => ({ label, url });
const unesco = source(
  "UNESCO · Component maps and coordinates",
  "https://whc.unesco.org/en/list/1739/maps/",
);
const tourism = (fort: string) =>
  source(
    `Maharashtra Tourism · ${fort}`,
    `https://maharashtratourism.gov.in/fort/${fort.toLowerCase()}/`,
  );
const geography = (page: string) =>
  source(
    `Wikipedia · ${page.replace(/_/g, " ")}`,
    `https://en.wikipedia.org/wiki/${page}`,
  );
const raigadDistrict = source(
  "Raigad District · Forts",
  "https://raigad.gov.in/en/tourist-place/forts-in-raigad/",
);
const sarkar = source(
  "Jadunath Sarkar · Shivaji and His Times",
  "https://archive.org/details/in.ernet.dli.2015.282812",
);

function photo(
  path: string,
  name: string,
  credit: string,
  license: string,
  original = false,
): NonNullable<Fort["media"]> {
  // Commons percent-encodes parentheses; unencoded variants are rejected by the thumbnailer.
  const file = encodeURIComponent(name).replace(
    /[()]/g,
    (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`,
  );
  return {
    url: original
      ? `https://upload.wikimedia.org/wikipedia/commons/${path}/${file}`
      : `https://upload.wikimedia.org/wikipedia/commons/thumb/${path}/${file}/1280px-${file}`,
    credit,
    license,
    source: `https://commons.wikimedia.org/wiki/File:${file}`,
  };
}

export const forts: Fort[] = [
  {
    slug: "shivneri",
    name: t("Shivneri", "शिवनेरी"),
    district: pune,
    type: "hill",
    coords: [73.85833, 19.19667],
    elevation: 1024,
    year: 1630,
    confidence: "verified",
    event: t(
      "Birth of Chhatrapati Shivaji Maharaj",
      "छत्रपती शिवाजी महाराजांचा जन्म",
    ),
    origin: t("Fort above medieval Junnar", "मध्ययुगीन जुन्नरजवळील गड"),
    figure: t(
      "Rajmata Jijabai and Chhatrapati Shivaji Maharaj",
      "राजमाता जिजाऊ आणि छत्रपती शिवाजी महाराज",
    ),
    story: t(
      "Shivneri was already a fort in 1630, when Rajmata Jijabai gave birth to Chhatrapati Shivaji Maharaj here. The birthplace memorial on the plateau looks down on Junnar, the town that sustained the hill settlement.",
      "इ. स. १६३० मध्ये राजमाता जिजाऊंनी छत्रपती शिवाजी महाराजांना जन्म दिला, तेव्हा शिवनेरीवर आधीपासूनच गड होता. पठारावरील जन्मस्थळाच्या स्मारकाखाली जुन्नर शहर वसले आहे.",
    ),
    architecture: t(
      "Seven gateways mark the ascent. On the plateau, Badami Talav and the Ganga–Jamuna cisterns show how water was kept close to the settlement.",
      "चढणीवर एकामागून एक सात दरवाजे लागतात. वर बदामी तलाव आणि गंगा-जमुना टाकी आहेत. गडावरील वस्तीसाठी पाण्याची कशी सोय केली होती, हे इथे दिसते.",
    ),
    difficulty: t("Moderate · stone steps", "मध्यम · दगडी पायऱ्या"),
    visit: t(
      "Start in Junnar. Choose a cool morning for the stepped visitor path; allow time for the memorial and do not enter the cisterns.",
      "जुन्नरहून सकाळच्या गारव्यात निघा. पायऱ्यांच्या वाटेने जाऊन जन्मस्थळ निवांत पाहा. पाण्याच्या टाक्यांत उतरू नका.",
    ),
    media: photo(
      "a/a1",
      "Shivneri_fort1.JPG",
      "Milind.dumbare",
      "Public domain",
    ),
    sources: [
      tourism("Shivneri"),
      unesco,
      source(
        "JSTOR · Study of the military architectures and remains of the Shivneri Fort",
        "https://www.jstor.org/stable/26264728",
      ),
    ],
  },
  {
    slug: "torna",
    name: t("Torna", "तोरणा"),
    aliases: ["Prachandagad", "प्रचंडगड"],
    district: pune,
    type: "hill",
    coords: [73.62272, 18.27607],
    elevation: 1403,
    year: 1646,
    confidence: "disputed",
    event: t(
      "One of the first forts brought into Swarajya (c. 1646)",
      "स्वराज्यात सामील झालेल्या आरंभीच्या गडांपैकी एक (सु. १६४६)",
    ),
    origin: t(
      "Older hill fort; founder uncertain",
      "जुना गिरिदुर्ग; संस्थापक निश्चित नाही",
    ),
    figure: shivaji,
    story: t(
      "Torna and nearby Rajgad formed an early centre of Swarajya in the Maval hills. Torna, taken in 1646, is often described as the first fort captured by Chhatrapati Shivaji Maharaj; accounts differ on the order of those early acquisitions.",
      "मावळातील तोरणा आणि शेजारचा राजगड हे सुरुवातीच्या स्वराज्याचे केंद्र होते. तोरणा हा छत्रपती शिवाजी महाराजांनी १६४६ मध्ये घेतलेला पहिला गड मानला जातो; मात्र आरंभीच्या गडांचा नेमका क्रम सर्व वृत्तान्तांत सारखा नाही.",
    ),
    architecture: t(
      "The long fortified ridges of Budhla Machi and Zunjar Machi give the hill its sprawling outline. The Mengai shrine offers a more intimate sense of life inside the walls.",
      "बुधला माची आणि झुंजार माची यांच्या लांब तटबंदीमुळे गडाचा विस्तार जाणवतो. तटांच्या आतले मेंगाईचे छोटे देऊळ गडावरील दैनंदिन आयुष्याची आठवण करून देते.",
    ),
    difficulty: t("Challenging · long ascent", "कठीण · लांब चढण"),
    visit: t(
      "From Velhe, Maharashtra Tourism estimates three to four hours for the ascent alone. Allow daylight for the return and choose a dry day rather than a foggy monsoon ridge.",
      "वेल्हे येथून फक्त चढाईलाच तीन ते चार तास लागू शकतात, असा महाराष्ट्र पर्यटन विभागाचा अंदाज आहे. उजेडात परतता येईल असे नियोजन करा; धुक्याऐवजी स्वच्छ, कोरडा दिवस निवडा.",
    ),
    media: photo(
      "0/0b",
      "Torna_Fort_aka_Kille_Prachangad.jpg",
      "Sopan Patil",
      "CC BY-SA 4.0",
    ),
    sources: [
      tourism("Torna"),
      geography("Torna_Fort"),
      source(
        "Maratha Atlas · Comparing early chronologies",
        "https://atlas.vishwasrao.org/battles/rajgad-and-torna-1646/",
      ),
    ],
  },
  {
    slug: "rajgad",
    name: t("Rajgad", "राजगड"),
    aliases: ["Murumbdev", "मुरुंबदेव"],
    district: pune,
    type: "hill",
    coords: [73.6825, 18.24611],
    elevation: 1376,
    year: 1647,
    confidence: "disputed",
    event: t(
      "Murumbdev becomes an early seat of Swarajya (c. 1647)",
      "मुरुंबदेव स्वराज्याचे आरंभीचे केंद्र बनला (सु. १६४७)",
    ),
    origin: t(
      "Murumbdev hill fort, expanded by Chhatrapati Shivaji Maharaj",
      "मुरुंबदेवाचा डोंगर; छत्रपती शिवाजी महाराजांनी गडाचा विस्तार केला",
    ),
    figure: shivaji,
    story: t(
      "For more than two decades the court governed from Rajgad before moving to Raigad. It was a family home as well: Chhatrapati Rajaram Maharaj was born here. The commonly cited 1647 marks the early occupation, not a documented inauguration of the capital.",
      "राजधानी रायगडावर हलण्यापूर्वी दोन दशकांहून अधिक काळ राजगडावरून कारभार चालत असे. हा राजघराण्याचा निवासही होता; छत्रपती राजाराम महाराजांचा जन्म येथे झाला. प्रचलित १६४७ हे वर्ष आरंभीच्या ताब्याचे आहे, राजधानीच्या उद्घाटनाची निश्चित तारीख नव्हे.",
    ),
    architecture: t(
      "The balekilla, or upper citadel, rises above three fortified spurs: Padmavati, Suvela and Sanjivani. A lake and temple survive on Padmavati Machi.",
      "पद्मावती, सुवेळा आणि संजीवनी या तीन माच्यांच्या वर बालेकिल्ला उभा आहे. पद्मावती माचीवर तलाव आणि मंदिर आजही पाहता येतात.",
    ),
    difficulty: t("Challenging · sustained climb", "कठीण · दीर्घ चढाई"),
    visit: t(
      "Gunjavane is a common base. The three machis extend far beyond the first viewpoint; plan your daylight and drinking water for the return, not just the climb.",
      "गुंजवणे हे पायथ्याचे एक गाव आहे. पहिल्या टप्प्यावर पोहोचल्यानंतरही तीन माच्यांचा विस्तार मोठा आहे. परतीसाठीही पुरेसे पाणी आणि दिवसाचा उजेड राखून ठेवा.",
    ),
    media: photo(
      "4/49",
      "Suvela_machi,Rajgad_fort,_Maharashtra,India_July2015.jpg",
      "Rohan sangodkar",
      "CC BY-SA 4.0",
    ),
    sources: [tourism("Rajgad"), unesco, sarkar],
  },
  {
    slug: "raigad",
    name: t("Raigad", "रायगड"),
    aliases: ["Rairi", "रायरी"],
    district: raigad,
    type: "hill",
    coords: [73.44444, 18.23611],
    elevation: 820,
    year: 1674,
    confidence: "verified",
    event: t("Coronation at Raigad", "रायगडावर राज्याभिषेक"),
    origin: t(
      "Rairi, rebuilt as a royal capital",
      "रायरीचा गड; राजधानीसाठी नव्याने बांधणी",
    ),
    figure: shivaji,
    story: t(
      "The coronation of Chhatrapati Shivaji Maharaj took place on this plateau in June 1674. Compared with the earlier capital at Rajgad, Raigad preserves an unusually legible public space: one can still see where the court assembled and where the throne stood.",
      "जून १६७४ मध्ये या पठारावर छत्रपती शिवाजी महाराजांचा राज्याभिषेक झाला. आधीच्या राजगडाच्या तुलनेत रायगडावर दरबाराची जागा आजही स्पष्ट ओळखता येते: राजसभा कुठे भरत असे आणि सिंहासन कुठे होते, हे दिसते.",
    ),
    architecture: t(
      "The Maha Darwaja marks the ascent to the plateau. Higher up, the Nagarkhana gateway frames the royal court; the throne seen today is a replica. Nearby Gangasagar is an artificial lake.",
      "पठाराच्या चढणीवर महादरवाजा लागतो. वर नगारखान्याच्या प्रवेशद्वारासमोर राजसदर आहे. आज दिसणारे सिंहासन ही प्रतिकृती आहे. जवळच मानवनिर्मित गंगासागर तलाव आहे.",
    ),
    difficulty: t(
      "Strenuous steps · ropeway option",
      "दमछाक करणाऱ्या पायऱ्या · रोपवेचा पर्याय",
    ),
    visit: t(
      "Approach from the Pachad area near Mahad. Check ropeway operations before travelling; even with a lift there is walking on uneven stone. Respect the samadhi and temple as places of remembrance and worship.",
      "महाडजवळील पाचाड परिसरातून गडावर जाता येते. निघण्याआधी रोपवे सुरू असल्याची खात्री करा; वरही उंचसखल दगडी वाटेवर चालावे लागते. समाधी आणि मंदिराचे पावित्र्य जपा.",
    ),
    media: photo(
      "d/de",
      "Nagarkhana,_Raigad_Fort,_India.jpg",
      "Nilamgandhre",
      "CC BY-SA 4.0",
    ),
    sources: [raigadDistrict, unesco, geography("Raigad_Fort")],
  },
  {
    slug: "pratapgad",
    name: t("Pratapgad", "प्रतापगड"),
    district: t("Satara", "सातारा"),
    type: "hill",
    coords: [73.57861, 17.93583],
    elevation: 1080,
    year: 1659,
    confidence: "verified",
    event: t("Encounter with Afzal Khan", "अफजलखानाशी भेट"),
    origin: t(
      "Commissioned by Chhatrapati Shivaji Maharaj, 1656",
      "छत्रपती शिवाजी महाराजांच्या आज्ञेने बांधला, १६५६",
    ),
    figure: t(
      "Chhatrapati Shivaji Maharaj and Afzal Khan",
      "छत्रपती शिवाजी महाराज आणि अफजलखान",
    ),
    story: t(
      "In November 1659, Chhatrapati Shivaji Maharaj met the Bijapur commander Afzal Khan below Pratapgad. Afzal Khan died and Bijapur’s army was defeated. The outcome changed the balance of power in Javli; later retellings vary in their details of the meeting.",
      "नोव्हेंबर १६५९ मध्ये प्रतापगडाच्या पायथ्याशी छत्रपती शिवाजी महाराज आणि विजापूरचे सरदार अफजलखान यांची भेट झाली. अफजलखान यांचा मृत्यू झाला आणि विजापूरच्या फौजेचा पराभव झाला. जावळीतील सत्तासंबंध बदलले; भेटीचे तपशील मात्र नंतरच्या कथनांत वेगवेगळे येतात.",
    ),
    architecture: t(
      "Upper and lower enclosures occupy different levels of the wooded hill. The Bhavani temple gives the lower enclosure a religious as well as a civic identity.",
      "जंगलाने व्यापलेल्या डोंगरावर गडाचे वरचे आणि खालचे भाग वेगवेगळ्या उंचींवर आहेत. खालच्या भागातील भवानी मंदिरामुळे हा परिसर आजही उपासनेचे स्थान आहे.",
    ),
    difficulty: t("Moderate · stepped visit", "मध्यम · पायऱ्यांची चढण"),
    visit: t(
      "A day visit from Mahabaleshwar leaves time for the temple and both levels. Wet steps can be slippery; keep to open visitor areas and leave the forest undisturbed.",
      "महाबळेश्वरहून एक दिवस राखल्यास मंदिर आणि गडाचे दोन्ही भाग पाहता येतात. ओल्या पायऱ्या निसरड्या असतात. खुल्या वाटांवरच राहा आणि परिसरातील वनराई जपा.",
    ),
    media: photo(
      "c/ca",
      "Pratapgad_The_Fort_of_Valour.jpg",
      "Neeraj Rane",
      "CC BY-SA 4.0",
    ),
    sources: [tourism("Pratapgad"), unesco, sarkar],
  },
  {
    slug: "sinhagad",
    name: t("Sinhagad", "सिंहगड"),
    aliases: ["Kondhana", "कोंढाणा"],
    district: pune,
    type: "hill",
    coords: [73.75527, 18.36566],
    elevation: 1312,
    year: 1670,
    confidence: "verified",
    event: t(
      "Kondhana regained; Subhedar Tanaji Malusare falls in battle",
      "कोंढाणा पुन्हा स्वराज्यात; सुभेदार तानाजी मालुसरे धारातीर्थी",
    ),
    origin: t(
      "Older fort known as Kondhana",
      "कोंढाणा नावाने ओळखला जाणारा जुना गड",
    ),
    figure: t("Subhedar Tanaji Malusare", "सुभेदार तानाजी मालुसरे"),
    story: t(
      "Subhedar Tanaji Malusare fell in battle as the Marathas regained Kondhana from the Mughals in 1670. His memory lives in Marathi ballads. The monitor lizard in popular versions belongs to storytelling, not to the securely documented facts of the battle.",
      "१६७० मध्ये मुघलांकडून कोंढाणा परत घेताना सुभेदार तानाजी मालुसरे धारातीर्थी पडले. मराठी पोवाड्यांत त्यांची स्मृती जिवंत आहे. प्रचलित कथेतली घोरपड हा लोकपरंपरेचा भाग आहे; ती लढाईतील सिद्ध घटना नव्हे.",
    ),
    architecture: t(
      "The Pune and Kalyan gateways retain their stone arches. Memorials on the plateau commemorate Subhedar Tanaji Malusare and Chhatrapati Rajaram Maharaj, whose stories belong to different generations.",
      "पुणे दरवाजा आणि कल्याण दरवाजाच्या दगडी कमानी टिकून आहेत. पठारावरील स्मारके सुभेदार तानाजी मालुसरे आणि छत्रपती राजाराम महाराज या दोन वेगळ्या पिढ्यांतील व्यक्तींची स्मृती जपतात.",
    ),
    difficulty: t("Moderate on foot", "पायी मध्यम चढाई"),
    visit: t(
      "Atkarwadi is a base for the public walking trail. Check current vehicle restrictions if planning to use the hill road. Thick cloud can obscure the plateau edges.",
      "पायथ्याच्या आतकरवाडीतून पायी जाण्याची वाट आहे. घाटरस्त्याने जाण्यापूर्वी वाहनांवरील स्थानिक निर्बंध तपासा. दाट धुक्यात पठाराच्या कडा दिसत नाहीत.",
    ),
    media: photo(
      "f/f5",
      "Sinhagad.jpg",
      "Amit mitkar, English Wikipedia",
      "CC BY-SA 3.0",
    ),
    sources: [tourism("Sinhagad"), geography("Sinhagad"), sarkar],
  },
  {
    slug: "purandar",
    name: t("Purandar", "पुरंदर"),
    district: pune,
    type: "hill",
    coords: [73.97361, 18.28078],
    elevation: 1374,
    year: 1665,
    confidence: "verified",
    event: t("Treaty of Purandar", "पुरंदरचा तह"),
    origin: t("Medieval Deccan stronghold", "मध्ययुगीन दख्खनमधील गड"),
    figure: t(
      "Fort commander Murarbaji Deshpande and Raja Jai Singh I",
      "किल्लेदार मुरारबाजी देशपांडे आणि राजे जयसिंग",
    ),
    story: t(
      "Fort commander Murarbaji Deshpande fell during the Mughal siege of 1665. The treaty negotiated by Chhatrapati Shivaji Maharaj and Raja Jai Singh I required the transfer of 23 forts to the Mughals. Purandar is also the birthplace of Chhatrapati Sambhaji Maharaj.",
      "१६६५ च्या मुघल वेढ्यात किल्लेदार मुरारबाजी देशपांडे धारातीर्थी पडले. छत्रपती शिवाजी महाराज आणि राजे जयसिंग यांच्यात झालेल्या तहानुसार २३ किल्ले मुघलांना द्यावे लागले. याच गडावर छत्रपती संभाजी महाराजांचा जन्म झाला होता.",
    ),
    architecture: t(
      "Purandar and smaller Vajragad are neighbouring forts, not two names for the same summit. On Purandar, the Dilli Darwaza and the Kedareshwar shrine stand at different stages of the climb.",
      "पुरंदर आणि आकाराने लहान वज्रगड हे शेजारी असलेले दोन स्वतंत्र गड आहेत. पुरंदरवरील चढाईच्या वेगवेगळ्या टप्प्यांवर दिल्ली दरवाजा आणि केदारेश्वर मंदिर लागतात.",
    ),
    difficulty: t("Moderate · access regulated", "मध्यम · प्रवेश नियमनाधीन"),
    visit: t(
      "Plan from Saswad or Narayanpur. Access is controlled: ask about identification, entry hours and photography rules before setting out. Visit only areas opened to the public.",
      "सासवड किंवा नारायणपूर येथून नियोजन करा. प्रवेश नियंत्रित असल्याने ओळखपत्र, वेळा आणि छायाचित्रणाचे नियम आधी तपासा. परवानगी असलेल्या भागांतच जा.",
    ),
    media: photo(
      "d/d5",
      "Purandar_Fort_-_AB.jpg",
      "Ashwin Baindur",
      "CC BY-SA 4.0",
    ),
    sources: [tourism("Purandar"), geography("Purandar_Fort"), sarkar],
  },
  {
    slug: "panhala",
    name: t("Panhala", "पन्हाळा"),
    district: kolhapur,
    type: "hill",
    coords: [74.10806, 16.81111],
    elevation: null,
    year: 1660,
    confidence: "verified",
    event: t("Siege of Panhala", "पन्हाळ्याचा वेढा"),
    origin: t(
      "Shilahara fort, expanded under Bijapur",
      "शिलाहारकालीन गड; आदिलशाहीत विस्तार",
    ),
    figure: t(
      "Chhatrapati Shivaji Maharaj and Siddi Jauhar",
      "छत्रपती शिवाजी महाराज आणि सिद्दी जौहर",
    ),
    story: t(
      "In 1660, Bijapur commander Siddi Jauhar besieged this plateau fort. Chhatrapati Shivaji Maharaj left for Vishalgad. Although the two forts are linked in public memory, Pavan Khind, where Baji Prabhu Deshpande is commemorated, is a separate place.",
      "१६६० मध्ये विजापूरचे सरदार सिद्दी जौहर यांनी पन्हाळ्याला वेढा घातला. छत्रपती शिवाजी महाराज पन्हाळ्यावरून विशाळगडाकडे निघाले. दोन्ही गड या प्रसंगाने जोडलेले असले, तरी बाजीप्रभू देशपांडे यांची स्मृती जपणारी पावनखिंड ही स्वतंत्र जागा आहे.",
    ),
    architecture: t(
      "The Ambarkhana granaries and Andhar Bavadi well tell a story of feeding and watering a hill settlement. The Teen Darwaza gateway is one of the best-known surviving landmarks.",
      "अंबरखान्यातील धान्यकोठारे आणि अंधारबाव गडावरील अन्न-पाण्याची व्यवस्था दाखवतात. तीन दरवाजा हा पन्हाळ्याचा आजही ओळखू येणारा ठळक भाग आहे.",
    ),
    difficulty: t(
      "Gentle to moderate · plateau walk",
      "सोपी ते मध्यम · पठारावरील फेरफटका",
    ),
    visit: t(
      "Panhala town near Kolhapur is itself on the plateau. Leave time to walk between monuments rather than expecting a single summit building; stay clear of unfenced drops.",
      "कोल्हापूरजवळचे पन्हाळा शहर पठारावरच आहे. गड म्हणजे एकच इमारत नाही; वास्तूंमधले अंतर चालण्यासाठी वेळ ठेवा. कठडे नसलेल्या कडांपासून दूर राहा.",
    ),
    media: photo(
      "f/fd",
      "Teen_darwaza_panhala.jpg",
      "Unknown photographer, 1894 · British Library collection",
      "Public domain",
    ),
    sources: [tourism("Panhala"), unesco, geography("Panhala_Fort"), sarkar],
  },
  {
    slug: "vishalgad",
    name: t("Vishalgad", "विशाळगड"),
    aliases: ["Khelna", "खेळणा", "विशालगड"],
    district: kolhapur,
    type: "hill",
    coords: [73.74333, 16.90611],
    elevation: null,
    year: 1660,
    confidence: "verified",
    event: t(
      "Chhatrapati Shivaji Maharaj reaches Vishalgad",
      "छत्रपती शिवाजी महाराज विशाळगडावर पोहोचले",
    ),
    origin: t("Medieval hill fort known as Khelna", "खेळणा नावाचा मध्ययुगीन गड"),
    figure: t("Baji Prabhu Deshpande", "बाजीप्रभू देशपांडे"),
    story: t(
      "Chhatrapati Shivaji Maharaj travelled to Vishalgad from besieged Panhala in 1660. Baji Prabhu Deshpande fell defending the pass now called Pavan Khind, a place of remembrance outside the fort.",
      "१६६० मध्ये छत्रपती शिवाजी महाराज पन्हाळ्याच्या वेढ्यातून निघून विशाळगडावर पोहोचले. आज पावनखिंड म्हणून ओळखल्या जाणाऱ्या खिंडीचे रक्षण करताना बाजीप्रभू देशपांडे धारातीर्थी पडले. हे स्मृतिस्थळ गडाच्या आवाराबाहेर आहे.",
    ),
    architecture: t(
      "Fragments of masonry, water storage and places of worship survive on the steep-sided hill. They are remains of a settlement occupied over many centuries, not one building campaign.",
      "उभ्या कड्यांच्या डोंगरावर दगडी बांधकामांचे अवशेष, पाण्याच्या साठवणीच्या जागा आणि उपासनास्थळे आहेत. हे अवशेष एकाच वेळच्या बांधकामाचे नसून अनेक शतकांच्या वस्तीच्या खुणा आहेत.",
    ),
    difficulty: t(
      "Uneven walking · check access",
      "उंचसखल वाट · प्रवेश आधी तपासा",
    ),
    visit: t(
      "Before travelling from the Shahuwadi area, check district notices for access and weather restrictions. Treat shrines and residents’ spaces with respect; never assume access through private homes.",
      "शाहूवाडी परिसरातून निघण्याआधी प्रवेश आणि हवामानासंबंधी जिल्हा प्रशासनाच्या सूचना तपासा. प्रार्थनास्थळांचा आणि रहिवाशांच्या जागेचा आदर करा; परवानगीशिवाय घरांतून जाऊ नका.",
    ),
    media: photo(
      "6/6c",
      "Surviving_Structure_on_Vishalgad.jpg",
      "Ankur P",
      "CC BY-SA 2.0",
    ),
    sources: [tourism("Vishalgad"), geography("Vishalgad"), sarkar],
  },
  {
    slug: "lohagad",
    name: t("Lohagad", "लोहगड"),
    aliases: ["Lohgad"],
    district: pune,
    type: "hill",
    coords: [73.47667, 18.71],
    elevation: 1033,
    year: 1670,
    confidence: "verified",
    event: t("Lohagad returns to Maratha control", "लोहगड पुन्हा स्वराज्यात"),
    origin: t(
      "Older fort; later Peshwa additions",
      "जुना गड; पेशवेकाळात काही बांधकामांची भर",
    ),
    figure: t(
      "Chhatrapati Shivaji Maharaj; later Nana Phadnavis",
      "छत्रपती शिवाजी महाराज; पुढे नाना फडणीस",
    ),
    story: t(
      "Above the routes linking the coast with the Deccan plateau, Lohagad served as a treasury. Ceded under the 1665 settlement, it returned to Maratha control in 1670. Its later waterworks also recall the period of Nana Phadnavis.",
      "कोकण आणि देश यांना जोडणाऱ्या मार्गांवर नजर असलेल्या लोहगडावर खजिना ठेवला जात असे. १६६५ च्या तहात गेलेला हा गड १६७० मध्ये पुन्हा स्वराज्यात आला. पाण्याच्या काही बांधकामांमधून पुढील नाना फडणीसांच्या काळाच्याही खुणा दिसतात.",
    ),
    architecture: t(
      "Four named gateways punctuate the stone staircase. Beyond the main plateau a long spur called Vinchukata, or scorpion’s sting, gives the fort its distinctive outline.",
      "दगडी पायऱ्यांच्या चढणीवर चार दरवाजे लागतात. पठारापलीकडे निमुळती होत गेलेली लांब सोंड म्हणजे विंचूकाटा; त्यामुळे गडाचा आकार दूरूनही ओळखू येतो.",
    ),
    difficulty: t("Moderate · many stone steps", "मध्यम · भरपूर दगडी पायऱ्या"),
    visit: t(
      "Lohagadwadi is the base for the steps; approaching from Malavli makes a longer outing. The nearby Bhaja caves offer a contrasting stop. Avoid the exposed spur in mist.",
      "पायऱ्यांची सुरुवात लोहगडवाडीतून होते. मळवलीपासून चालत आल्यास अधिक वेळ लागतो. जवळच असलेली भाजे लेणीही पाहता येतात. धुक्यात उघड्या सोंडेवर जाऊ नका.",
    ),
    media: photo(
      "5/55",
      "Panoramic_view_of_the_bastions_of_Lohagad_Fort_2.jpg",
      "Rangan Datta Wiki",
      "CC BY-SA 4.0",
    ),
    sources: [tourism("Lohagad"), unesco],
  },
  {
    slug: "sindhudurg",
    name: t("Sindhudurg", "सिंधुदुर्ग"),
    district: sindhudurg,
    type: "sea",
    coords: [73.45972, 16.0425],
    elevation: null,
    year: 1664,
    confidence: "verified",
    event: t("Construction begins on Kurte island", "कुरटे बेटावर बांधकामास सुरुवात"),
    origin: t(
      "Commissioned by Chhatrapati Shivaji Maharaj, 1664",
      "छत्रपती शिवाजी महाराजांच्या आज्ञेने बांधकाम सुरू, १६६४",
    ),
    figure: shivaji,
    story: t(
      "Chhatrapati Shivaji Maharaj commissioned the island fort off Malvan in 1664 to support the navy rooted in the Konkan ports. Building took several years. The Shri Shivrajeshwar Temple inside the walls remains a place of worship.",
      "कोकणातील बंदरांवर आधारलेल्या आरमारासाठी छत्रपती शिवाजी महाराजांनी १६६४ मध्ये मालवणसमोरील बेटावर किल्ला बांधण्यास सुरुवात केली. बांधकाम काही वर्षे चालले. तटांच्या आतले श्री शिवराजेश्वर मंदिर गडावरील जिवंत उपासनापरंपरेची साक्ष देते.",
    ),
    architecture: t(
      "Rounded bastions and an angled gateway follow the island’s rocky shore. Freshwater wells inside the walls distinguish the water used by residents from the salt water surrounding them.",
      "बेटाच्या खडकाळ किनाऱ्याला अनुसरून गोलाकार बुरुज आणि वळणदार प्रवेशद्वार बांधले आहेत. चारही बाजूंना खारे पाणी असूनही आतल्या विहिरी वस्तीला गोडे पाणी पुरवत असत.",
    ),
    difficulty: t(
      "Boat crossing · uneven landing",
      "होडीचा प्रवास · खडबडीत उतरण",
    ),
    visit: t(
      "Use an authorised passenger boat from Malvan and wear a life jacket. Confirm the return sailing before landing; heavy seas can stop service, especially during the monsoon.",
      "मालवणहून अधिकृत प्रवासी होडीने जा आणि जीवनरक्षक जाकीट घाला. उतरण्याआधी परतीच्या फेरीची खात्री करा. समुद्र खवळल्यास, विशेषतः पावसाळ्यात, सेवा बंद राहू शकते.",
    ),
    media: photo(
      "3/3a",
      "Sindhudurg_fort.JPG",
      "Sballal",
      "Public domain",
      true,
    ),
    sources: [tourism("Sindhudurg"), unesco],
  },
  {
    slug: "vijaydurg",
    name: t("Vijaydurg", "विजयदुर्ग"),
    aliases: ["Gheria", "घेरिया"],
    district: sindhudurg,
    type: "sea",
    coords: [73.33333, 16.56083],
    elevation: null,
    year: 1653,
    confidence: "disputed",
    event: t(
      "The coastal fort comes under Chhatrapati Shivaji Maharaj (commonly dated 1653)",
      "किनाऱ्यावरील जुना किल्ला छत्रपती शिवाजी महाराजांच्या ताब्यात (प्रचलित वर्ष १६५३)",
    ),
    origin: t(
      "Older Gheria fort; expanded under Chhatrapati Shivaji Maharaj",
      "घेरिया नावाचा जुना किल्ला; छत्रपती शिवाजी महाराजांच्या काळात विस्तार",
    ),
    figure: t(
      "Chhatrapati Shivaji Maharaj and the Angre family",
      "छत्रपती शिवाजी महाराज आणि आंग्रे घराणे",
    ),
    story: t(
      "Unlike the island fort at Malvan, Vijaydurg occupies a headland at the mouth of Waghotan Creek. Chhatrapati Shivaji Maharaj enlarged the existing fort, which became an important Maratha naval base. The later Angre dock on the creek belongs to that wider maritime landscape.",
      "मालवणच्या बेटावरील किल्ल्यापेक्षा विजयदुर्गाचे स्थान वेगळे आहे: तो वाघोटण खाडीच्या मुखाशी भूशिरावर आहे. छत्रपती शिवाजी महाराजांनी जुन्या गडाचा विस्तार केला आणि तो आरमाराचा महत्त्वाचा तळ झाला. पुढील आंग्रेकालीन गोदी याच खाडीच्या परिसरात होती.",
    ),
    architecture: t(
      "Three circuits of fortification enclose the headland. Archaeologists have also studied submerged stone formations nearby; whether one of them was a purpose-built wall remains debated.",
      "भूशिराभोवती तिहेरी तटबंदी आहे. जवळच्या समुद्रतळावरील दगडी रचनांचाही पुरातत्त्वज्ञांनी अभ्यास केला आहे. त्यांपैकी एक रचना मानवनिर्मित भिंत होती का, याबद्दल एकमत नाही.",
    ),
    difficulty: t(
      "Short land approach · uneven masonry",
      "जमिनीवरून जवळचा मार्ग · उंचसखल दगडी वाट",
    ),
    visit: t(
      "The entrance is reached from Vijaydurg village; no open-sea crossing is needed. Explore the public paths rather than climbing on sea-facing masonry.",
      "विजयदुर्ग गावातून जमिनीवरूनच प्रवेशद्वारापाशी पोहोचता येते; समुद्र ओलांडावा लागत नाही. समुद्राकडील तटांवर चढण्याऐवजी परवानगी असलेल्या वाटांवरून गड पाहा.",
    ),
    media: photo(
      "9/9f",
      "Bastions_of_vijaydurg.jpg",
      "Ravi Vaidyanathan",
      "CC BY 2.0",
    ),
    sources: [
      tourism("Vijaydurg"),
      source(
        "मराठी विश्वकोश · विजयदुर्ग",
        "https://marathivishwakosh.maharashtra.gov.in/54609/",
      ),
      unesco,
    ],
  },
  {
    slug: "suvarnadurg",
    name: t("Suvarnadurg", "सुवर्णदुर्ग"),
    district: t("Ratnagiri", "रत्नागिरी"),
    type: "sea",
    coords: [73.08444, 17.81639],
    elevation: null,
    year: null,
    confidence: "disputed",
    event: t(
      "An island joins the Maratha naval network",
      "मराठा आरमाराच्या किल्ल्यांमध्ये सुवर्णदुर्गाचा समावेश",
    ),
    origin: t(
      "Seventeenth-century works; first builder uncertain",
      "सतराव्या शतकातील बांधकाम; मूळ बांधणाऱ्याबद्दल मतभेद",
    ),
    figure: kanhoji,
    story: t(
      "The island off Harnai belonged to the port network later associated with the Angre admirals. Accounts differ on whether Chhatrapati Shivaji Maharaj built anew or enlarged an earlier Bijapur fort, so no foundation year is assigned here.",
      "हर्णैसमोरील हे बेट पुढे आंग्रे घराण्याच्या आरमारी बंदरांच्या जाळ्याचा भाग होते. छत्रपती शिवाजी महाराजांनी नवा किल्ला बांधला की आधीच्या आदिलशाही गडाचा विस्तार केला, याविषयी मतभेद आहेत. म्हणून स्थापनेचे निश्चित वर्ष दिलेले नाही.",
    ),
    architecture: t(
      "The island’s enclosure is separate from the smaller mainland forts at Harnai. Look across the water and the two parts of this historic harbour can be read together.",
      "बेटावरील सुवर्णदुर्गाची तटबंदी आणि हर्णै किनाऱ्यावरील छोटे किल्ले स्वतंत्र आहेत. पाण्यापलीकडे पाहिल्यास या ऐतिहासिक बंदराचे दोन्ही भाग एकत्र दिसतात.",
    ),
    difficulty: t(
      "Boat access · landing not assured",
      "होडीने प्रवेश · बेटावर उतरणे नेहमी शक्य नाही",
    ),
    visit: t(
      "Ask at Harnai harbour whether a licensed boat can land and return that day. The mainland view is an alternative when there is no safe crossing.",
      "त्या दिवशी अधिकृत होडीला बेटावर उतरून परत येणे शक्य आहे का, हे हर्णै बंदरात विचारा. सागरी प्रवास सुरक्षित नसल्यास किनाऱ्यावरूनच गड पाहता येतो.",
    ),
    media: photo(
      "8/84",
      "Entrance_to_Suvarnadurg.JPG",
      "AshLin",
      "CC BY-SA 3.0",
    ),
    sources: [
      unesco,
      geography("Suvarnadurg"),
      source(
        "मराठी विश्वकोश · कनकदुर्ग आणि फत्तेदुर्ग",
        "https://marathivishwakosh.maharashtra.gov.in/37341/",
      ),
    ],
  },
  {
    slug: "kolaba",
    name: t("Kolaba", "कुलाबा"),
    aliases: ["Kulaba", "Colaba", "कोलाबा"],
    district: raigad,
    type: "sea",
    coords: [72.8642, 18.6344],
    elevation: null,
    year: 1680,
    confidence: "disputed",
    event: t(
      "Late Maratha building works off Alibag (c. 1680)",
      "अलिबागसमोरील शिवकालीन बांधकामाचा अखेरचा टप्पा (सु. १६८०)",
    ),
    origin: t(
      "Seventeenth-century tidal fort",
      "सतराव्या शतकातील भरती-ओहोटीच्या क्षेत्रातला किल्ला",
    ),
    figure: kanhoji,
    story: t(
      "Chhatrapati Shivaji Maharaj and his successor, Chhatrapati Sambhaji Maharaj, are both associated with work on Kolaba. Accounts give different dates for the earliest building, so 1680 should not be read as its certain foundation year. It later became Admiral Kanhoji Angre’s principal naval base.",
      "कुलाब्याच्या बांधकामाशी छत्रपती शिवाजी महाराज आणि त्यांचे उत्तराधिकारी छत्रपती संभाजी महाराज या दोघांचा संबंध येतो. पहिल्या बांधकामाच्या तारखा वेगवेगळ्या दिल्या जातात; १६८० हे निश्चित स्थापना वर्ष नव्हे. पुढे हा सरखेल कान्होजी आंग्रे यांचा प्रमुख आरमारी तळ बनला.",
    ),
    architecture: t(
      "One gateway faces Alibag and the other the sea. The freshwater wells within the enclosure are a reminder that the fort had to support a resident community.",
      "एक दरवाजा अलिबागकडे तर दुसरा समुद्राकडे आहे. तटांच्या आतल्या गोड्या पाण्याच्या विहिरी गडावरील वस्तीच्या गरजांची आठवण करून देतात.",
    ),
    difficulty: t("Tidal access · conditions vary", "प्रवेश भरती-ओहोटीवर अवलंबून"),
    visit: t(
      "Enquire at Alibag beach about official crossings and return times. Never judge the tide from the exposed sand or follow others into rising water.",
      "अलिबाग किनाऱ्यावर अधिकृत प्रवासाची सोय आणि परतीची वेळ विचारा. उघडी वाळू दिसते म्हणून पाण्याचा अंदाज बांधू नका; भरतीत इतरांच्या मागे पाण्यात उतरू नका.",
    ),
    media: photo(
      "e/e6",
      "Kolaba_Fort_-_Alibag.JPG",
      "Chirag Upadhyay",
      "CC BY-SA 4.0",
    ),
    sources: [raigadDistrict, geography("Kolaba_Fort")],
  },
  {
    slug: "chakan",
    name: t("Chakan", "चाकण"),
    aliases: ["Sangram Durg", "Sangramdurg", "संग्रामदुर्ग"],
    district: pune,
    type: "land",
    coords: [73.8626, 18.75703],
    elevation: null,
    year: 1660,
    confidence: "verified",
    event: t("Siege of Sangram Durg", "संग्रामदुर्गाचा वेढा"),
    origin: t(
      "Medieval fort in the town of Chakan",
      "चाकण शहरातील मध्ययुगीन भुईकोट",
    ),
    figure: t("Fort commander Firangoji Narsala", "किल्लेदार फिरंगोजी नरसाळा"),
    story: t(
      "In 1660 Firangoji Narsala commanded Chakan during a prolonged siege by Shaista Khan’s Mughal army. The fort eventually fell. Unlike the hill capitals, this stronghold stood on level ground amid the settlements north of Pune.",
      "१६६० मध्ये शाहिस्तेखानाच्या मुघल फौजेने चाकणला दीर्घ वेढा घातला तेव्हा फिरंगोजी नरसाळा किल्लेदार होते. अखेर गड मुघलांकडे गेला. डोंगरावरील राजधान्यांपेक्षा हा गड वेगळा होता: पुण्याच्या उत्तरेला वस्तीच्या सपाट प्रदेशात उभारलेला हा भुईकोट आहे.",
    ),
    architecture: t(
      "Historical descriptions record a roughly square enclosure, corner towers and a moat. Only fragments survive in the town; a visitor should not expect to see the full seventeenth-century plan.",
      "ऐतिहासिक वर्णनांत साधारण चौकोनी तट, कोपऱ्यांवर बुरुज आणि खंदक यांची नोंद आहे. शहरात आता काही अवशेषच टिकले आहेत; सतराव्या शतकाचा संपूर्ण आराखडा आज दिसत नाही.",
    ),
    difficulty: t(
      "Town walk · no hill ascent",
      "शहरातून फेरफटका · डोंगराची चढाई नाही",
    ),
    visit: t(
      "Look for Sangram Durg in Chakan town, not a hill trail outside it. Respect local residents and conservation barriers; loose stones should be left where they are.",
      "संग्रामदुर्ग चाकण शहरातच आहे; गावाबाहेर डोंगरवाट शोधायची गरज नाही. स्थानिक रहिवाशांचा आणि संवर्धनासाठी लावलेल्या अडथळ्यांचा आदर करा. सुटे दगड जागेवरच राहू द्या.",
    ),
    media: photo(
      "5/54",
      "Chakan_Fort-_Sangram_Durg_(7637611332).jpg",
      "shankar s.",
      "CC BY 2.0",
    ),
    sources: [
      sarkar,
      geography("Chakan_fort"),
      source(
        "Wikidata · Sangram Durg",
        "https://www.wikidata.org/wiki/Q13117117",
      ),
      source(
        "Maharashtra Government · Sangramdurg conservation order",
        "https://gr.maharashtra.gov.in/Site/Upload/Government%20Resolutions/English/202403121558398423.pdf",
      ),
    ],
  },
];
