// The longer pages: about, help, accessibility, privacy and terms.

const en = {
  about: {
    title: "About CivicCare",
    subtitle: "Smart India Hackathon 2025, problem statement SIH25031",
    sections: [
      {
        heading: "What it is for",
        body: [
          "CivicCare is a prototype for reporting and fixing civic problems, made for Smart India Hackathon 2025 (problem statement SIH25031, Government of Jharkhand, Clean & Green Technology).",
          "Citizens report potholes, garbage, water leaks, blocked drains and dark streetlights with a photo, a place on the map and, if they like, their voice in English or Hindi.",
        ],
      },
      {
        heading: "What it does",
        list: [
          "Sorts each report by kind and urgency, and passes it to the right department.",
          "Shows everyone what has happened so far and how long is left to fix it.",
          "Asks for a photo of the finished work, which the citizen confirms and rates.",
          "Has a public map, finds reports of the same problem, and shows how each department is doing.",
        ],
      },
      {
        heading: "Please note",
        body: ["CivicCare is a student prototype. It is not an official service of the Government of India or the Government of Jharkhand."],
      },
    ],
  },
  help: {
    title: "Help",
    subtitle: "How to report a problem and follow it",
    sections: [
      {
        heading: "Reporting a problem",
        list: [
          "Sign in, or create a citizen account on the first page.",
          "Choose “Report an issue”. Say what is wrong, set the pin on the map and add up to 3 photos. You can also speak instead of typing.",
          "Send it. You get an ID such as CC-202501, and the report shows up under “My complaints”.",
        ],
      },
      {
        heading: "Checking a repair",
        body: [
          "A worker can only close a job with a photo of the finished work. Open the report and drag the handle to compare before and after. Then confirm and rate the repair, or reopen the report and say what is still wrong.",
        ],
      },
      {
        heading: "Making it easier to read",
        body: [
          "The bar at the top has text size (A-, A, A+), high contrast, day and night colours, and English or Hindi. On a phone, these are in the menu.",
        ],
      },
    ],
  },
  accessibility: {
    title: "Accessibility",
    subtitle: "Designed with GIGW and WCAG 2.1 level AA in mind",
    sections: [
      {
        heading: "What we aim for",
        body: ["Everyone should be able to use CivicCare, including people who use a screen reader, only a keyboard, or larger text."],
      },
      {
        heading: "What is built in",
        list: [
          "A link that skips straight to the main content, and clear regions for screen readers.",
          "A visible outline on whatever has keyboard focus, and dialogs that close with Escape.",
          "Three text sizes, high contrast, and light or dark colours.",
          "Status and urgency shown with a word and an icon, never with colour alone.",
          "Every report on the map is also in a list.",
          "English and Hindi throughout.",
          "Far less movement for anyone who has asked their device to reduce motion.",
        ],
      },
    ],
  },
  privacy: {
    title: "Privacy",
    subtitle: "What this prototype does with your data",
    sections: [
      {
        heading: "What is stored",
        body: ["CivicCare stores your name, email and role, what you write in a report, the photos you add and the place you mark on the map."],
      },
      {
        heading: "What is public",
        body: ["The public map shows what a report says, its kind, status, place, photos and number of votes. It does not show email addresses."],
      },
      {
        heading: "Please be careful",
        body: ["Do not put ID numbers, bank details or confidential documents into this prototype."],
      },
    ],
  },
  terms: {
    title: "Terms of use",
    subtitle: "For the CivicCare SIH25031 prototype",
    sections: [
      {
        heading: "This is a demonstration",
        body: ["CivicCare was made for learning and for Smart India Hackathon 2025. Reports sent here do not reach real municipal offices."],
      },
      {
        heading: "Fair use",
        list: [
          "Send reports that are true and respectful, with nothing abusive or unlawful.",
          "Do not try to get around the limits or upload harmful files.",
          "Administrators may hide spam and merge reports of the same problem.",
        ],
      },
    ],
  },
};

const hi = {
  about: {
    title: "सिविककेयर का परिचय",
    subtitle: "स्मार्ट इंडिया हैकाथॉन 2025, समस्या विवरण SIH25031",
    sections: [
      {
        heading: "यह किसलिए है",
        body: [
          "सिविककेयर नागरिक समस्याओं को बताने और ठीक करवाने का एक प्रोटोटाइप है, जो स्मार्ट इंडिया हैकाथॉन 2025 (समस्या विवरण SIH25031, झारखंड सरकार, क्लीन एंड ग्रीन टेक्नोलॉजी) के लिए बनाया गया है।",
          "नागरिक गड्ढे, कचरे, पानी के रिसाव, जाम नाली और बंद स्ट्रीटलाइट की शिकायत फ़ोटो और नक्शे पर जगह के साथ करते हैं। चाहें तो हिंदी या अंग्रेज़ी में बोलकर भी बता सकते हैं।",
        ],
      },
      {
        heading: "यह क्या करता है",
        list: [
          "हर शिकायत को किस्म और गंभीरता से छाँटकर सही विभाग तक पहुँचाता है।",
          "सबको दिखाता है कि अब तक क्या हुआ और ठीक करने के लिए कितना समय बाकी है।",
          "पूरे हुए काम की फ़ोटो माँगता है, जिसकी पुष्टि और रेटिंग नागरिक करता है।",
          "सार्वजनिक नक्शा रखता है, एक ही समस्या की कई शिकायतें पहचानता है और हर विभाग का काम दिखाता है।",
        ],
      },
      {
        heading: "ध्यान दें",
        body: ["सिविककेयर छात्रों का बनाया प्रोटोटाइप है। यह भारत सरकार या झारखंड सरकार की आधिकारिक सेवा नहीं है।"],
      },
    ],
  },
  help: {
    title: "मदद",
    subtitle: "समस्या कैसे बताएँ और उस पर नज़र कैसे रखें",
    sections: [
      {
        heading: "समस्या बताना",
        list: [
          "साइन इन करें, या पहले पेज पर नागरिक खाता बनाएँ।",
          "“समस्या बताएँ” चुनें। क्या ख़राब है यह लिखें, नक्शे पर पिन लगाएँ और 3 तक फ़ोटो जोड़ें। लिखने की जगह बोल भी सकते हैं।",
          "भेज दें। आपको CC-202501 जैसी एक आईडी मिलेगी और शिकायत “मेरी शिकायतें” में दिखेगी।",
        ],
      },
      {
        heading: "मरम्मत की जाँच",
        body: [
          "कर्मचारी पूरे हुए काम की फ़ोटो लगाए बिना काम बंद नहीं कर सकता। शिकायत खोलें और बीच की पट्टी खिसकाकर पहले और बाद की फ़ोटो मिलाएँ। फिर मरम्मत की पुष्टि और रेटिंग करें, या शिकायत दोबारा खोलकर बताएँ कि अब भी क्या ख़राब है।",
        ],
      },
      {
        heading: "पढ़ना आसान बनाना",
        body: [
          "सबसे ऊपर की पट्टी में अक्षरों का आकार (A-, A, A+), गहरा कंट्रास्ट, दिन और रात के रंग, और हिंदी या अंग्रेज़ी मिलती है। फ़ोन पर ये मेनू में हैं।",
        ],
      },
    ],
  },
  accessibility: {
    title: "सुगम्यता",
    subtitle: "GIGW और WCAG 2.1 स्तर AA को ध्यान में रखकर बनाया गया",
    sections: [
      {
        heading: "हमारा लक्ष्य",
        body: ["सिविककेयर हर कोई इस्तेमाल कर सके, वे लोग भी जो स्क्रीन रीडर, सिर्फ़ कीबोर्ड या बड़े अक्षरों का सहारा लेते हैं।"],
      },
      {
        heading: "क्या-क्या शामिल है",
        list: [
          "सीधे मुख्य सामग्री पर ले जाने वाला लिंक, और स्क्रीन रीडर के लिए साफ़ हिस्से।",
          "कीबोर्ड से चुनी गई चीज़ के चारों ओर साफ़ रेखा, और Escape से बंद होने वाली खिड़कियाँ।",
          "अक्षरों के तीन आकार, गहरा कंट्रास्ट, और हल्के या गहरे रंग।",
          "स्थिति और गंभीरता शब्द और चिह्न दोनों से, सिर्फ़ रंग से कभी नहीं।",
          "नक्शे की हर शिकायत सूची में भी मिलती है।",
          "पूरा ऐप हिंदी और अंग्रेज़ी दोनों में।",
          "जिन्होंने अपने डिवाइस पर कम हलचल चुनी है, उनके लिए बहुत कम एनिमेशन।",
        ],
      },
    ],
  },
  privacy: {
    title: "निजता",
    subtitle: "यह प्रोटोटाइप आपके डेटा का क्या करता है",
    sections: [
      {
        heading: "क्या सहेजा जाता है",
        body: ["सिविककेयर आपका नाम, ईमेल और भूमिका, शिकायत में लिखी बात, जोड़ी गई फ़ोटो और नक्शे पर चुनी गई जगह सहेजता है।"],
      },
      {
        heading: "सबको क्या दिखता है",
        body: ["सार्वजनिक नक्शे पर शिकायत का विवरण, किस्म, स्थिति, जगह, फ़ोटो और वोटों की गिनती दिखती है। ईमेल पता नहीं दिखता।"],
      },
      {
        heading: "सावधानी रखें",
        body: ["इस प्रोटोटाइप में पहचान पत्र के नंबर, बैंक की जानकारी या गोपनीय कागज़ात न डालें।"],
      },
    ],
  },
  terms: {
    title: "उपयोग की शर्तें",
    subtitle: "सिविककेयर SIH25031 प्रोटोटाइप के लिए",
    sections: [
      {
        heading: "यह एक प्रदर्शन है",
        body: ["सिविककेयर सीखने और स्मार्ट इंडिया हैकाथॉन 2025 के लिए बनाया गया है। यहाँ भेजी शिकायतें असली नगर निगम दफ़्तरों तक नहीं पहुँचतीं।"],
      },
      {
        heading: "सही इस्तेमाल",
        list: [
          "सच्ची और सम्मानजनक शिकायतें भेजें, जिनमें कुछ भी अपमानजनक या ग़ैरक़ानूनी न हो।",
          "सीमाओं से बचने या हानिकारक फ़ाइलें डालने की कोशिश न करें।",
          "प्रशासक स्पैम छिपा सकते हैं और एक ही समस्या की शिकायतें मिला सकते हैं।",
        ],
      },
    ],
  },
};

export const INFO = { en, hi };
