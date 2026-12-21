export const SCHOOL = {
  name: { en: "Ooratchi Ontriya Nadunilai Palli", ta: "ஊராட்சி ஒன்றிய நடுநிலைப் பள்ளி" },
  place: { en: "Aathinatham", ta: "ஆதிநத்தம்" },
};

export const STORY = {
  en: `Nestled in the heart of Aathinatham, our school has been a lantern of learning for over two decades. Every morning, the temple bell and the school bell ring together — one for the soul, one for the mind. This portal is the digital diary where our teachers record the daily rhythm of attendance, and where our Headmaster watches over every child with a caring eye.`,
  ta: `ஆதிநத்தத்தின் இதயத்தில் அமைந்துள்ள எங்கள் பள்ளி, இருபது ஆண்டுகளுக்கும் மேலாகக் கல்வியின் விளக்காக ஒளிர்கிறது. ஒவ்வொரு காலையும் கோயில் மணியும் பள்ளி மணியும் ஒன்றாகவே ஒலிக்கும் — ஒன்று ஆன்மாவிற்கு, மற்றொன்று அறிவிற்கு. இந்த இணையதளம், ஆசிரியர்கள் தினசரி வருகையைப் பதிவு செய்யும் மின்னணு நாட்குறிப்பு; தலைமை ஆசிரியர் ஒவ்வொரு குழந்தையையும் அன்புடன் கவனிக்கும் இடம்.`,
};

export const FACTS = [
  {
    en: "Tamil Nadu has one of the oldest living languages in the world — over 2,000 years old!",
    ta: "தமிழ்நாடு உலகின் மிகப் பழமையான வாழும் மொழிகளில் ஒன்றைக் கொண்டுள்ளது — 2,000 ஆண்டுகளுக்கும் மேல் பழமையானது!",
  },
  {
    en: "Regular attendance is the single strongest predictor of a child's success in school.",
    ta: "தொடர் வருகை, ஒரு குழந்தையின் பள்ளி வெற்றியை முன்னறிவிக்கும் மிக முக்கியமான காரணியாகும்.",
  },
  {
    en: "A 10-minute morning walk improves concentration for up to 2 hours.",
    ta: "காலை 10 நிமிட நடைபயிற்சி, கவனத்தை 2 மணி நேரம் வரை மேம்படுத்துகிறது.",
  },
  {
    en: "Children who read 20 minutes a day encounter ~1.8 million words a year.",
    ta: "நாளொன்றுக்கு 20 நிமிடம் படிக்கும் குழந்தைகள் ஆண்டுக்கு சுமார் 18 லட்சம் சொற்களைச் சந்திக்கிறார்கள்.",
  },
  {
    en: "The word 'teacher' in Tamil is 'ஆசிரியர்' — one who imparts life, not just lessons.",
    ta: "'ஆசிரியர்' எனும் சொல் வெறும் பாடங்களை மட்டுமல்ல, வாழ்வையும் ஊட்டுபவர் எனப் பொருள்படும்.",
  },
  {
    en: "Bilingual students show stronger problem-solving skills than monolingual peers.",
    ta: "இருமொழி மாணவர்கள் ஒரே மொழி பேசும் நண்பர்களை விட சிறந்த சிக்கல் தீர்க்கும் திறன் கொண்டவர்கள்.",
  },
  {
    en: "The average child laughs 300 times a day. Keep smiling!",
    ta: "சராசரி குழந்தை நாளொன்றுக்கு 300 முறை சிரிக்கிறது. சிரித்துக்கொண்டே இருங்கள்!",
  },
  {
    en: "Attendance in Class 1–8 shapes habits that last a lifetime.",
    ta: "1–8 வகுப்புகளின் வருகை, வாழ்நாள் முழுவதும் நிலைக்கும் பழக்கங்களை உருவாக்குகிறது.",
  },
];

export const CLASSES = Array.from({ length: 8 }, (_, i) => ({ id: String(i + 1), std: i + 1 }));

export const FACILITIES = [
  {
    key: "library",
    icon: "book",
    title: { en: "Library", ta: "நூலகம்" },
    desc: {
      en: "Over 1,200 books in Tamil & English, open daily after school.",
      ta: "தமிழ் & ஆங்கிலத்தில் 1,200-க்கும் மேற்பட்ட புத்தகங்கள், தினமும் பள்ளி முடிந்ததும் திறந்திருக்கும்.",
    },
  },
  {
    key: "playground",
    icon: "sparkles",
    title: { en: "Playground", ta: "விளையாட்டு மைதானம்" },
    desc: {
      en: "Kabaddi, kho-kho, and athletics — every child plays every day.",
      ta: "கபடி, கோ-கோ, தடகளம் — ஒவ்வொரு குழந்தையும் தினமும் விளையாடுகிறது.",
    },
  },
  {
    key: "computer",
    icon: "shield",
    title: { en: "Computer Lab", ta: "கணினி ஆய்வகம்" },
    desc: {
      en: "15 computers with digital literacy classes for Classes 6–8.",
      ta: "6–8 வகுப்புகளுக்கு டிஜிட்டல் கல்வி வகுப்புகளுடன் 15 கணினிகள்.",
    },
  },
  {
    key: "midday",
    icon: "heart",
    title: { en: "Mid-Day Meal", ta: "மதிய உணவுத் திட்டம்" },
    desc: {
      en: "Fresh, hot meals prepared daily for every enrolled child.",
      ta: "பதிவு செய்யப்பட்ட ஒவ்வொரு குழந்தைக்கும் தினமும் புதிதாக, சூடாக உணவு.",
    },
  },
  {
    key: "health",
    icon: "user",
    title: { en: "Health Checkups", ta: "மருத்துவ பரிசோதனை" },
    desc: {
      en: "Monthly health camps with the local PHC team.",
      ta: "உள்ளூர் அரசு மருத்துவமனை குழுவுடன் மாதாந்திர மருத்துவ முகாம்.",
    },
  },
  {
    key: "smart",
    icon: "graduation",
    title: { en: "Smart Classes", ta: "ஸ்மார்ட் வகுப்புகள்" },
    desc: {
      en: "Projector-based learning for every class, 2 days a week.",
      ta: "வாரம் 2 நாட்கள் ஒவ்வொரு வகுப்பிற்கும் ப்ரொஜெக்டர் கற்றல்.",
    },
  },
];