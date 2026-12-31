import type { Text } from "./types";

export type LandmarkNote = {
  /** Clean bilingual display name overriding noisy/misspelled OSM tags. */
  name: Text;
  /** Short factual note shown when the visitor taps the pin in the 3D layout. */
  note: Text;
  /** Hide redundant peak/outline duplicates from the pin bar. */
  hidden?: boolean;
};

/**
 * Curated bilingual notes keyed by OpenStreetMap feature ID from
 * `public/layouts/<slug>.json`. Coordinates always come from the real OSM data.
 */
export const landmarkNotes: Record<string, LandmarkNote> = {
  // === Raigad ===
  n2857750315: {
    name: { en: "Maha Darwaja", mr: "महादरवाजा" },
    note: {
      en: "The monumental main gateway of Raigad, flanked by tall stone bastions and reached by a steep, curved stepped approach that blocked direct charges.",
      mr: "दोन उंच दगडी बुरुजांमधील रायगडाचे मुख्य प्रवेशद्वार. वळणदार पायऱ्यांच्या चढणीमुळे थेट हल्ला रोखता येत असे.",
    },
  },
  n5719275591: {
    name: { en: "Mena Darwaja", mr: "मेणा दरवाजा" },
    note: {
      en: "A quieter gateway on the south side leading toward the royal residential quarter and the queen's apartments (Ranivasa).",
      mr: "राणीवसा आणि राजवाड्याच्या परिसराकडे नेणारा दक्षिणेकडील प्रवेशद्वार.",
    },
  },
  n5719275594: {
    name: { en: "Samadhi of Chhatrapati Shivaji Maharaj", mr: "छत्रपती शिवाजी महाराज समाधी" },
    note: {
      en: "The memorial octagonal plinth beside the Jagadishwar Temple complex, honouring Chhatrapati Shivaji Maharaj, who passed away at Raigad in 1680.",
      mr: "जगदीश्वर मंदिराशेजारील अष्टकोनी समाधी स्थळ. इ.स. १६८० मध्ये येथे छत्रपती शिवाजी महाराजांचे महानिर्वाण झाले.",
    },
  },
  n5719275596: {
    name: { en: "Shri Jagadishwar Temple", mr: "श्री जगदीश्वर मंदिर" },
    note: {
      en: "Built under Chhatrapati Shivaji Maharaj, this Shiva temple stands near the eastern plateau ridge and remains a living centre of worship.",
      mr: "छत्रपती शिवाजी महाराजांच्या काळात बांधलेले पूर्वेकडील पठारावरील शिवमंदिर; आजही येथे नियमित पूजा होते.",
    },
  },
  n5913741266: {
    name: { en: "Raigad Summit", mr: "रायगड माथा" },
    note: { en: "", mr: "" },
    hidden: true,
  },
  n12865247146: {
    name: { en: "Chhatrapati Shivaji Maharaj Statue", mr: "छत्रपती शिवाजी महाराज पुतळा" },
    note: {
      en: "A later bronze commemorative statue placed near the historic court axis between the Nagarkhana and the Market street.",
      mr: "नगारखाना आणि बाजारपेठेच्या परिसरात उभारलेला आधुनिक कांस्य स्मारक पुतळा.",
    },
  },
  n13678601851: {
    name: { en: "Raj Sinhasan (Meghadambari)", mr: "राजसिंहासन (मेघडंबरी)" },
    note: {
      en: "Marks the throne site of the June 1674 coronation inside the royal court. The carved golden canopy seen today is a modern replica.",
      mr: "जून १६७४ मधील राज्याभिषेकाचे सिंहासन स्थान. आज दिसणारी मेघडंबरी ही प्रतिकृती आहे.",
    },
  },
  n13678601857: {
    name: { en: "Shri Vyadeshwar Mandir", mr: "श्री व्याडेश्वर मंदिर" },
    note: {
      en: "A small shrine inside the southern precinct near the ministers' residences and Kushavarta tank.",
      mr: "अष्टप्रधान वाड्यांच्या आणि कुशावर्त तलावाच्या जवळ असलेले लहान देवालय.",
    },
  },
  n13678601862: {
    name: { en: "Takmak Tok", mr: "टकमक टोक" },
    note: {
      en: "A sheer cliff promontory on the northern edge of Raigad with sweeping views across the Sahyadri valleys. Keep well back from the unfenced drop.",
      mr: "रायगडाच्या उत्तरेकडील उभा कडा. येथून सह्याद्रीच्या दऱ्यांचे विस्तीर्ण दर्शन होते; कठडे नसल्याने कड्यापासून दूर राहा.",
    },
  },
  n13678601871: {
    name: { en: "Shri Shirkai Devi Mandir", mr: "श्री शिरकाई देवी मंदिर" },
    note: {
      en: "Dedicated to the fort's guardian goddess, Shirkaidevi, close to the Hatti Talav and the central spine of the plateau.",
      mr: "गडाची ग्रामदेवता शिरकाई देवीचे मंदिर; हत्ती तलाव आणि पठाराच्या मध्यभागाजवळ आहे.",
    },
  },
  n13678601872: {
    name: { en: "Holicha Mal", mr: "होळीचा माळ" },
    note: {
      en: "The broad open ground just outside the Nagarkhana gateway where public gatherings and seasonal festivals were held.",
      mr: "नगारखान्याच्या बाहेरचे मोकळे मैदान; येथे सण, उत्सव आणि सार्वजनिक कार्यक्रम होत असत.",
    },
  },
  n13678601875: {
    name: { en: "Nagarkhana", mr: "नगारखाना" },
    note: {
      en: "The towering drum house and entrance hall to the Raj Darbar. Its acoustics are famous for carrying sound cleanly across the courtyard.",
      mr: "राजदरबाराच्या प्रवेशावरील उंच नगारखाना. त्याच्या रचनेमुळे दरबारातील आवाज स्पष्ट ऐकू येतो.",
    },
  },
  n13678601876: {
    name: { en: "Rayri Caves", mr: "रायरी गुहा" },
    note: {
      en: "Rock-cut cisterns and cave shelters carved into the volcanic basalt beneath the plateau rim.",
      mr: "पठाराच्या कडेखाली काळ्या कातळात कोरलेल्या गुहा व पाण्याची टाकी.",
    },
  },
  w265623002: {
    name: { en: "Bazar Peth (Market Street)", mr: "बाजारपेठ" },
    note: {
      en: "Twin parallel stone rows lining a wide street, raised high enough so mounted riders could trade directly from horseback.",
      mr: "दोन समांतर दगडी ओळींची भव्य बाजारपेठ; घोड्यावर बसूनही खरेदी-विक्री करता येईल अशी चौथऱ्यांची उंची होती.",
    },
  },
  w1389889872: {
    name: { en: "Gangasagar Talav", mr: "गंगासागर तलाव" },
    note: {
      en: "A large artificial rainwater reservoir built next to the royal citadel to supply drinking water throughout the dry season.",
      mr: "राजवाड्याच्या शेजारी बांधलेला मोठा मानवनिर्मित तलाव; उन्हाळ्यातही गडाची पाण्याची गरज भागवत असे.",
    },
  },
  w1389894807: {
    name: { en: "Hatti Talav", mr: "हत्ती तलाव" },
    note: {
      en: "A stepped masonry tank traditionally associated with the fort's water supply for elephants and transport animals.",
      mr: "परंपरेनुसार गडावरील हत्ती आणि इतर प्राण्यांसाठी वापरला जाणारा दगडी बांधकामाचा तलाव.",
    },
  },
  w1389894808: {
    name: { en: "Ashtapradhan Wade", mr: "अष्टप्रधान वाडे" },
    note: {
      en: "Stone plinth remains of the residences and offices used by the eight ministers of the Maratha administrative council.",
      mr: "स्वराज्याच्या अष्टप्रधान मंडळाच्या निवासस्थानांचे आणि कार्यालयांचे दगडी चौथरे.",
    },
  },
  w1389894809: {
    name: { en: "Kushavarta Talav", mr: "कुशावर्त तलाव" },
    note: {
      en: "A smaller square water tank beside the ministers' quarter, part of Raigad's rainwater-harvesting network.",
      mr: "अष्टप्रधान परिसराजवळील चौकोनी तलाव; गडावरील जलसंधारण व्यवस्थेचा एक भाग.",
    },
  },
  w1389894810: {
    name: { en: "Kavi Kalash Residence", mr: "कवी कलश वाडा" },
    note: {
      en: "Ruined house platform traditionally linked to Kavi Kalash, advisor and companion to Chhatrapati Sambhaji Maharaj.",
      mr: "छत्रपती संभाजी महाराजांचे सल्लागार कवी कलश यांच्याशी परंपरेने जोडलेला वाड्याचा चौथरा.",
    },
  },
  w1389894812: {
    name: { en: "Kolimb Talav", mr: "कोळींब तलाव" },
    note: {
      en: "A reservoir near the eastern plateau beyond Jagadishwar Temple, collecting monsoon runoff.",
      mr: "जगदीश्वर मंदिरापलीकडील पूर्वेच्या पठारावर पावसाचे पाणी साठवणारा तलाव.",
    },
  },
  w1492684864: {
    name: { en: "Raj Darbar (Royal Court)", mr: "राजदरबार (राजसदर)" },
    note: {
      en: "The open courtyard and assembly hall where state matters were heard. Entering via the Nagarkhana aligned visitors directly with the throne.",
      mr: "राज्याचा कारभार चालणारी मुख्य राजसदर. नगारखान्यातून प्रवेश केल्यावर थेट सिंहासनाकडे नजर जात असे.",
    },
  },
  w1492684865: {
    name: { en: "Ranivasa (Queen's Palace)", mr: "राणीवसा" },
    note: {
      en: "Six parallel foundation rows mark the sheltered royal apartments on the western side of the inner citadel.",
      mr: "बालेकिल्ल्याच्या पश्चिमेकडे राणीवशाच्या सहा समांतर इमारतींचे दगडी चौथरे आजही दिसतात.",
    },
  },
  w1492684866: {
    name: { en: "Raj Mahal", mr: "राजमहाल" },
    note: {
      en: "Foundation walls of the royal residential quarters standing between the Darbar hall and the Queen's Palace.",
      mr: "राजसदर आणि राणीवसा यांच्यामध्ये असलेला राजनिवासाचा परिसर.",
    },
  },
  w1492684868: {
    name: { en: "Hatti Khana", mr: "हत्तीखाना" },
    note: {
      en: "A stone enclosure near the central ridge associated with sheltering elephants inside the capital.",
      mr: "राजधानीतील हत्तींच्या निवाऱ्याशी परंपरेने जोडलेली दगडी वास्तू.",
    },
  },

  // === Rajgad ===
  n1065083092: { name: { en: "Rajgad Summit", mr: "राजगड माथा" }, note: { en: "", mr: "" }, hidden: true },
  n13299455317: {
    name: { en: "Rajwada (Royal Residence)", mr: "राजवाडा" },
    note: {
      en: "Plinth remains of the royal residence inside the Balekilla, the seat of government for over two decades before Raigad.",
      mr: "रायगडापूर्वी दोन दशकांहून अधिक काळ राजधानी राहिलेल्या बालेकिल्ल्यातील राजवाड्याचे अवशेष.",
    },
  },
  n13299455335: {
    name: { en: "Balekilla Maha Darwaja", mr: "बालेकिल्ला महादरवाजा" },
    note: {
      en: "The steep gateway guarding the upper citadel above Padmavati, Suvela and Sanjivani Machis.",
      mr: "पद्मावती, सुवेळा आणि संजीवनी माच्यांच्या वर असलेल्या बालेकिल्ल्याचे मुख्य प्रवेशद्वार.",
    },
  },
  w1056222957: {
    name: { en: "Chandrakor Talav", mr: "चंद्रकोर तलाव" },
    note: {
      en: "A crescent-shaped rock-cut water cistern supplying the upper citadel garrison.",
      mr: "बालेकिल्ल्यावरील पाण्याची गरज भागवणारे चंद्रकोराच्या आकाराचे टाके.",
    },
  },
  w1450009803: {
    name: { en: "Brahmeshwar Temple", mr: "ब्रह्मेश्वर मंदिर" },
    note: {
      en: "A shrine atop the narrow fortified crest of the Balekilla.",
      mr: "बालेकिल्ल्याच्या उंच व निमुळत्या माथ्यावरील मंदिर.",
    },
  },
  w1450009809: {
    name: { en: "Janani Mata Temple", mr: "जननी माता मंदिर" },
    note: {
      en: "A quiet shrine inside the upper citadel overlooking the steep valleys of Gunjavane.",
      mr: "बालेकिल्ल्याच्या आवारातील जननी मातेचे मंदिर.",
    },
  },

  // === Torna ===
  n1065083094: { name: { en: "Torna Summit", mr: "तोरणा माथा" }, note: { en: "", mr: "" }, hidden: true },
  n13299504368: {
    name: { en: "Zunjar Machi", mr: "झुंजार माची" },
    note: {
      en: "A dramatic, narrow fortified ridge jutting south-east from the main citadel—one of Torna's defining defensive spurs.",
      mr: "गडावरून आग्नेयेस निमुळती गेलेली झुंजार माची; तोरण्याच्या अभेद्य रचनेची खरी ओळख.",
    },
  },
  n13299504398: {
    name: { en: "Kokan Darwaja", mr: "कोकण दरवाजा" },
    note: {
      en: "The western cliffside gateway overlooking the valleys leading toward the Konkan and Raigad.",
      mr: "कोकण आणि रायगडाकडील दरीकडे उघडणारा पश्चिमेचा दरवाजा.",
    },
  },
  w1450013139: {
    name: { en: "Mengai Devi Temple", mr: "मेंगाई देवी मंदिर" },
    note: {
      en: "The guardian temple on Torna's plateau, traditionally offering shelter to trekkers and reflecting daily garrison life.",
      mr: "तोरण्यावरील मेंगाई देवीचे मंदिर; गडावरील वस्तीच्या श्रद्धेचे व दैनंदिन जीवनाचे केंद्र.",
    },
  },
  w1450013140: {
    name: { en: "Torneshwar Mahadev Temple", mr: "तोरणेश्वर महादेव मंदिर" },
    note: {
      en: "A stone Shiva shrine inside the fort enclosure, after which local tradition links the hill's name.",
      mr: "गडावरील प्राचीन तोरणेश्वर महादेवाचे मंदिर.",
    },
  },
  w1450013143: {
    name: { en: "Khokad Tank", mr: "खोकड टाके" },
    note: {
      en: "One of the high-altitude rock-cut water cisterns storing monsoon rain along Torna's ridge.",
      mr: "तोरण्याच्या माथ्यावर पावसाचे पाणी साठवणारे कातळकोरीव टाके.",
    },
  },
  w1450013152: {
    name: { en: "Tornajai Devi Temple", mr: "तोरणाजाई देवी मंदिर" },
    note: {
      en: "A hilltop shrine overlooking the Maval valleys near the main plateau.",
      mr: "मावळच्या दऱ्यांकडे पाहणारे तोरणाजाई देवीचे मंदिर.",
    },
  },

  // === Pratapgad ===
  n7187965438: { name: { en: "Pratapgad Summit", mr: "प्रतापगड माथा" }, note: { en: "", mr: "" }, hidden: true },
  n13649044497: {
    name: { en: "Hanuman Mandir", mr: "हनुमान मंदिर" },
    note: {
      en: "A shrine positioned within the fort's fortified grounds along the visitor route.",
      mr: "गडावरील मार्गाजवळील हनुमान मंदिर.",
    },
  },
  n13694982841: {
    name: { en: "Redka Buruj", mr: "रेडका बुरुज" },
    note: {
      en: "A rounded stone bastion reinforcing the wooded ramparts of Pratapgad above the Javli slopes.",
      mr: "जावळीच्या उतारांवर लक्ष ठेवणारा प्रतापगडाचा गोलाकार बुरुज.",
    },
  },
  n13694982842: {
    name: { en: "Yashwant Buruj", mr: "यशवंत बुरुज" },
    note: {
      en: "A prominent flanking bastion guarding the fort wall's angle across the steep valley drop.",
      mr: "तटबंदीच्या कोपऱ्याचे रक्षण करणारा भक्कम यशवंत बुरुज.",
    },
  },
  n13694982858: {
    name: { en: "Tehelni Buruj (Jiva Mahala Buruj)", mr: "टेहळणी बुरुज (जिवा महाला बुरुज)" },
    note: {
      en: "A lookout bastion offering wide sightlines over the approaches from Javli and Mahabaleshwar.",
      mr: "जावळी आणि महाबळेश्वरच्या वाटेवर नजर ठेवणारा टेहळणी बुरुज.",
    },
  },
  w1494563054: {
    name: { en: "Shri Tulja Bhavani Mandir", mr: "श्री तुळजा भवानी मंदिर" },
    note: {
      en: "Established under Chhatrapati Shivaji Maharaj in the lower enclosure; the spiritual focal point of Pratapgad.",
      mr: "छत्रपती शिवाजी महाराजांनी स्थापन केलेले खालच्या भागातील भवानी माता मंदिर.",
    },
  },
  w1494563056: {
    name: { en: "Chhatrapati Shivaji Maharaj Statue", mr: "छत्रपती शिवाजी महाराज पुतळा" },
    note: {
      en: "The equestrian bronze memorial overlooking the upper fort lawn, unveiled in 1957.",
      mr: "वरच्या बालेकिल्ल्यात इ.स. १९५७ मध्ये अनावरण झालेला अश्वारूढ स्मारक पुतळा.",
    },
  },
  w1494563057: {
    name: { en: "Shri Kedareshwar Mandir", mr: "श्री केदारेश्वर मंदिर" },
    note: {
      en: "A Shiva temple inside the upper citadel (Balekilla) near the summit enclosure.",
      mr: "वरच्या बालेकिल्ल्यातील केदारेश्वर महादेव मंदिर.",
    },
  },
  w1494563058: {
    name: { en: "Raj Sadar", mr: "राजसदर" },
    note: {
      en: "The court platform within the lower fortified area where strategic discussions could be held.",
      mr: "खालच्या आवारातील दरबाराचा चौथरा.",
    },
  },
  w1494563059: {
    name: { en: "Shri Vetal Mandir", mr: "श्री वेताळ मंदिर" },
    note: {
      en: "A small shrine within Pratapgad's wooded grounds.",
      mr: "प्रतापगडाच्या वनराईतील लहान मंदिर.",
    },
  },

  // === Panhala ===
  n1333684517: {
    name: { en: "Teen Darwaza", mr: "तीन दरवाजा" },
    note: {
      en: "Panhala's famous three-gated entrance sequence, designed with interlocking chambers to trap attackers who breached the outer arch.",
      mr: "एकामागून एक तीन प्रवेशद्वारे असलेली अभेद्य रचना; बाहेरील दरवाजा तुटल्यास शत्रूला आत अडकवण्यासाठी बांधलेले.",
    },
  },
  n1707887209: {
    name: { en: "Pusati Buruj", mr: "पुसाटी बुरुज" },
    note: {
      en: "A massive multi-tiered bastion on the fort's southern rim projecting sharply over the valley slopes.",
      mr: "दक्षिणेकडील कड्यावर उभा असलेला भव्य आणि मजबूत पुसाटी बुरुज.",
    },
  },
  n4593955898: {
    name: { en: "Baji Prabhu Deshpande Statue", mr: "बाजीप्रभू देशपांडे पुतळा" },
    note: {
      en: "A memorial honouring Baji Prabhu Deshpande, remembered for his stand at Pavan Khind during the 1660 breakout from Panhala.",
      mr: "१६६० च्या पन्हाळा सुटकेत पावनखिंडीत लढलेल्या बाजीप्रभू देशपांडे यांचे स्मारक.",
    },
  },
  n4593975954: {
    name: { en: "Sajja Kothi", mr: "सज्जा कोठी" },
    note: {
      en: "A Bijapur-era domed pavilion perched on the ramparts looking north toward the road leading to Vishalgad.",
      mr: "आदिलशाही काळातील दुमजली कोठी; येथून उत्तरेच्या विशाळगडाच्या वाटेवर नजर ठेवता येत असे.",
    },
  },
  n7598209779: { name: { en: "Maharaja Shrine", mr: "मंदिर" }, note: { en: "", mr: "" }, hidden: true },
  n13330046393: {
    name: { en: "North Gate (Wagh Darwaza)", mr: "उत्तरेकडील दरवाजा (वाघ दरवाजा)" },
    note: {
      en: "Northern gateway along Panhala's huge ~9 km rampart circuit.",
      mr: "पन्हाळ्याच्या सुमारे ९ किमी तटबंदीतील उत्तरेकडील प्रवेशद्वार.",
    },
  },
  w464262251: {
    name: { en: "Tabak Udyan", mr: "तबक उद्यान" },
    note: {
      en: "A landscaped plateau terrace inside the town area offering valley vistas below the old walls.",
      mr: "तटबंदीच्या आतील पठारावरील बगीचा व दरीचे दृश्य स्थळ.",
    },
  },

  // === Lohagad ===
  n810377785: { name: { en: "Lohagad Summit", mr: "लोहगड माथा" }, note: { en: "", mr: "" }, hidden: true },
  r10567786: { name: { en: "Lohagad", mr: "लोहगड" }, note: { en: "", mr: "" }, hidden: true },
  n921634546: {
    name: { en: "Ganesh Darwaza", mr: "गणेश दरवाजा" },
    note: {
      en: "The first of the four sequential stone gateways climbing the main stair from Lohagadwadi.",
      mr: "लोहगडवाडीकडून चढताना लागणाऱ्या चार दरवाजांपैकी पहिला प्रवेशद्वार.",
    },
  },
  n921634559: {
    name: { en: "Narayan Darwaza", mr: "नारायण दरवाजा" },
    note: {
      en: "The second gateway, added later to strengthen the ascent and protect underground grain and treasure stores.",
      mr: "दुसरे प्रवेशद्वार; चढण अधिक सुरक्षित करण्यासाठी आणि कोठारांच्या रक्षणासाठी बांधलेले.",
    },
  },
  n921634537: {
    name: { en: "Hanuman Darwaza", mr: "हनुमान दरवाजा" },
    note: {
      en: "The third gateway, carved into a sharp bend in the stone staircase.",
      mr: "दगडी पायऱ्यांच्या वळणावर असलेले तिसरे प्रवेशद्वार.",
    },
  },
  n921634579: {
    name: { en: "Maha Darwaza", mr: "महादरवाजा" },
    note: {
      en: "The fourth and highest gateway opening onto Lohagad's wide summit plateau.",
      mr: "पठारावर उघडणारे चौथे आणि शेवटचे मुख्य प्रवेशद्वार.",
    },
  },
  n921634588: {
    name: { en: "Darwaza", mr: "दरवाजा" },
    note: {
      en: "A fortified stone archway guarding the saddle route along the hill perimeter.",
      mr: "डोंगराच्या वाटेचे रक्षण करणारी दगडी कमान.",
    },
  },
  n13649019284: {
    name: { en: "Gayamukh Khind", mr: "गायमुख खिंड" },
    note: {
      en: "The pass connecting Lohagad with neighbouring Visapur fort across the Pawna ridge.",
      mr: "लोहगड आणि शेजारचा विसापूर किल्ला यांना जोडणारी खिंड.",
    },
  },
  w41392124: {
    name: { en: "Dargah", mr: "दर्गा" },
    note: {
      en: "A historic stone shrine standing on the central summit plateau.",
      mr: "गडाच्या मुख्य पठारावरील ऐतिहासिक दगडी वास्तू.",
    },
  },
  w78499503: {
    name: { en: "Hatti Talav", mr: "हत्ती तलाव" },
    note: {
      en: "A stepped reservoir on the plateau, part of Lohagad's monsoon water-storage system.",
      mr: "पठारावरील पायऱ्यांचा हत्ती तलाव; पावसाचे पाणी साठवून ठेवण्याची व्यवस्था.",
    },
  },

  // === Sinhagad ===
  n1065082306: { name: { en: "Sinhagad Summit", mr: "सिंहगड माथा" }, note: { en: "", mr: "" }, hidden: true },
  n3721058066: {
    name: { en: "Kalyan Darwaza", mr: "कल्याण दरवाजा" },
    note: {
      en: "The southern stone archway overlooking the valley route from the Konkan and Kalyan side.",
      mr: "दक्षिणेकडील दरीकडे उघडणारा प्राचीन कल्याण दरवाजा.",
    },
  },
  n3721058067: {
    name: { en: "Pune Darwaza", mr: "पुणे दरवाजा" },
    note: {
      en: "The main north-eastern entrance facing Pune, framed by rock-cut steps and heavy masonry walls.",
      mr: "पुण्याच्या बाजूने गडावर येण्याचा मुख्य दरवाजा; दगडी पायऱ्या आणि भक्कम तटबंदीने वेढलेला.",
    },
  },

  // === Shivneri ===
  n11590932572: { name: { en: "Shivneri Fort", mr: "शिवनेरी किल्ला" }, note: { en: "", mr: "" }, hidden: true },
  n5503345161: {
    name: { en: "Birthplace of Chhatrapati Shivaji Maharaj", mr: "छत्रपती शिवाजी महाराज जन्मस्थळ" },
    note: {
      en: "The two-storey stone building (Shivai Bhavan) on the plateau marking the birthplace of Chhatrapati Shivaji Maharaj in 1630.",
      mr: "इ.स. १६३० मध्ये छत्रपती शिवाजी महाराजांचा जन्म झालेली पठारावरील दुमजली दगडी वास्तू.",
    },
  },

  // === Purandar ===
  n7400453211: { name: { en: "Purandar Summit", mr: "पुरंदर माथा" }, note: { en: "", mr: "" }, hidden: true },
  n7400492386: {
    name: { en: "Vajragad (Rudramal)", mr: "वज्रगड (रुद्रमाळ)" },
    note: {
      en: "The neighbouring twin peak east of Purandar; capturing Vajragad in 1665 let Mughal artillery fire directly down on Purandar.",
      mr: "पुरंदरच्या पूर्वेकडील शेजारचा किल्ला. १६६५ मध्ये मुघलांनी वज्रगड जिंकून पुरंदरवर तोफा डागल्या.",
    },
  },
  w281798401: {
    name: { en: "Purandar Balekilla (Citadel)", mr: "पुरंदर बालेकिल्ला" },
    note: {
      en: "The fortified upper enclosure rising steeply above the lower machi terrace and the historic treaty grounds.",
      mr: "माचीच्या वर उभा असलेला पुरंदरचा मजबूत बालेकिल्ला.",
    },
  },

  // === Sindhudurg ===
  n2713509503: {
    name: { en: "Sindhudurg Main Gate (Dilli Darwaza)", mr: "सिंधुदुर्ग मुख्य दरवाजा" },
    note: {
      en: "A concealed entrance tucked into the curved rampart so passing ships see only an unbroken stone wall from the sea.",
      mr: "तटाच्या वळणात लपवलेला मुख्य दरवाजा; समुद्रातून पाहिल्यास सलग भिंतच दिसते, दरवाजा ओळखता येत नाही.",
    },
  },

  // === Kolaba ===
  n13404030704: {
    name: { en: "Shri Siddhivinayak Mandir", mr: "श्री सिद्धिविनायक मंदिर" },
    note: {
      en: "A notable temple inside the tidal sea fort complex, rebuilt during the Peshwa period.",
      mr: "कुलाबा जलदुर्गाच्या आतील प्रमुख गणेश मंदिर; पेशवेकाळात पुनर्रचित.",
    },
  },
  n13404030709: {
    name: { en: "Shiv Mandir", mr: "शिव मंदिर" },
    note: {
      en: "A historic stone shrine standing beside the freshwater tank inside Kolaba's walls.",
      mr: "कुलाब्याच्या तटबंदीत गोड्या पाण्याच्या तलावाशेजारी असलेले शिवमंदिर.",
    },
  },
  n13404046024: {
    name: { en: "Hanuman Mandir", mr: "हनुमान मंदिर" },
    note: {
      en: "A small shrine positioned along the southern wall of the island enclosure.",
      mr: "बेटाच्या दक्षिणेकडील तटालगत असलेले हनुमान मंदिर.",
    },
  },

  // === Suvarnadurg ===
  n8397096506: { name: { en: "Suvarnadurg", mr: "सुवर्णदुर्ग" }, note: { en: "", mr: "" }, hidden: true },

  // === Chakan ===
  n5149351056: {
    name: { en: "Shri Someshwar Mandir", mr: "श्री सोमेश्वर मंदिर" },
    note: {
      en: "A stone Shiva temple standing inside the historic grounds adjacent to Sangram Durg's surviving walls.",
      mr: "संग्रामदुर्गाच्या अवशेषांलगतच्या परिसरातील दगडी सोमेश्वर शिवमंदिर.",
    },
  },
};

/**
 * Curated next-fort suggestions so explorers naturally hop along connected
 * history and geography (e.g. Panhala -> Vishalgad, Torna -> Rajgad).
 */
export const nearbyForts: Record<string, string[]> = {
  shivneri: ["chakan", "lohagad"],
  torna: ["rajgad", "raigad"],
  rajgad: ["torna", "sinhagad"],
  raigad: ["pratapgad", "rajgad"],
  pratapgad: ["raigad", "panhala"],
  sinhagad: ["rajgad", "purandar"],
  purandar: ["sinhagad", "rajgad"],
  panhala: ["vishalgad", "pratapgad"],
  vishalgad: ["panhala", "vijaydurg"],
  lohagad: ["shivneri", "chakan"],
  sindhudurg: ["vijaydurg", "suvarnadurg"],
  vijaydurg: ["sindhudurg", "suvarnadurg"],
  suvarnadurg: ["vijaydurg", "kolaba"],
  kolaba: ["suvarnadurg", "raigad"],
  chakan: ["shivneri", "sinhagad"],
};
