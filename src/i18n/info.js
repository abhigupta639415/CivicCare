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
          "Sorts each complaint by type and priority, and passes it to the department concerned.",
          "Shows the action taken so far and the time left for resolution.",
          "Requires a photograph of the finished work, which the citizen confirms and rates.",
          "Has a public map, finds complaints about the same problem, and shows the performance of each department.",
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
    subtitle: "How to lodge a complaint and track it",
    sections: [
      {
        heading: "Lodging a complaint",
        list: [
          "Open Citizen login and log in, or register there.",
          "Choose “Lodge a complaint”. Describe the problem, mark the place on the map and add up to 3 photographs. You can also speak instead of typing.",
          "Submit it. You get a complaint number such as CC-202501, and the complaint is listed under “My complaints”.",
        ],
      },
      {
        heading: "Confirming the work",
        body: [
          "A worker can only mark a complaint as resolved with a photograph of the finished work. Open the complaint to see the photographs before and after the work. Then confirm and rate it, or reopen the complaint and state what is still wrong.",
        ],
      },
      {
        heading: "Accounts for municipal staff",
        list: [
          "A municipal officer opens “Staff codes” and creates a code for the electrician or field worker.",
          "The electrician or field worker opens Organisation login, chooses the role, presses Register and types in the code.",
          "Each code works for one person, within 7 days.",
        ],
      },
      {
        heading: "Making it easier to read",
        body: [
          "The bar at the top has text size (A-, A, A+), high contrast, light and dark colours, and English or Hindi. On a phone, these are in the menu.",
        ],
      },
    ],
  },
  accessibility: {
    title: "Accessibility statement",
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
          "Status and priority shown with a word and an icon, never with colour alone.",
          "Every complaint on the map is also in a list.",
          "English and Hindi throughout.",
          "Far less movement for anyone who has asked their device to reduce motion.",
        ],
      },
    ],
  },
  privacy: {
    title: "Privacy policy",
    subtitle: "What this prototype does with your data",
    sections: [
      {
        heading: "What is stored",
        body: ["CivicCare stores your name, email and role, what you write in a complaint, the photographs you add and the place you mark on the map."],
      },
      {
        heading: "What is public",
        body: ["The public map shows what a complaint says, its type, status, location, photographs and number of supporters. It does not show email addresses."],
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
        body: ["CivicCare was made for learning and for Smart India Hackathon 2025. Complaints lodged here do not reach real municipal offices."],
      },
      {
        heading: "Fair use",
        list: [
          "Lodge complaints that are true and respectful, with nothing abusive or unlawful.",
          "Do not try to get around the limits or upload harmful files.",
          "Administrators may hide spam and merge complaints about the same problem.",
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
          "नागरिक गड्ढे, कचरे, पानी के रिसाव, जाम नाली और बंद स्ट्रीटलाइट की शिकायत फ़ोटो और मानचित्र पर स्थान के साथ करते हैं। चाहें तो हिंदी या अंग्रेज़ी में बोलकर भी बता सकते हैं।",
        ],
      },
      {
        heading: "यह क्या करता है",
        list: [
          "हर शिकायत को प्रकार और प्राथमिकता के अनुसार संबंधित विभाग तक पहुँचाता है।",
          "अब तक हुई कार्रवाई और निस्तारण के लिए शेष समय दिखाता है।",
          "पूरे हुए कार्य की फ़ोटो अनिवार्य करता है, जिसकी पुष्टि और रेटिंग नागरिक करता है।",
          "सार्वजनिक मानचित्र रखता है, एक ही समस्या की कई शिकायतें पहचानता है और हर विभाग का प्रदर्शन दिखाता है।",
        ],
      },
      {
        heading: "ध्यान दें",
        body: ["सिविककेयर छात्रों का बनाया प्रोटोटाइप है। यह भारत सरकार या झारखंड सरकार की आधिकारिक सेवा नहीं है।"],
      },
    ],
  },
  help: {
    title: "सहायता",
    subtitle: "शिकायत कैसे दर्ज करें और उसकी स्थिति कैसे देखें",
    sections: [
      {
        heading: "शिकायत दर्ज करना",
        list: [
          "नागरिक लॉगिन खोलें और लॉगिन करें, या वहीं पंजीकरण करें।",
          "“शिकायत दर्ज करें” चुनें। समस्या का विवरण लिखें, मानचित्र पर स्थान चुनें और अधिकतम 3 फ़ोटो जोड़ें। लिखने की जगह बोल भी सकते हैं।",
          "शिकायत भेजें। आपको CC-202501 जैसी शिकायत संख्या मिलेगी और शिकायत “मेरी शिकायतें” में दिखेगी।",
        ],
      },
      {
        heading: "कार्य की पुष्टि",
        body: [
          "कर्मचारी पूरे हुए कार्य की फ़ोटो के बिना शिकायत निस्तारित नहीं कर सकता। शिकायत खोलकर पहले और बाद की फ़ोटो देखें। फिर पुष्टि और रेटिंग करें, या शिकायत दोबारा खोलकर बताएँ कि अब भी क्या समस्या है।",
        ],
      },
      {
        heading: "नगर निगम कर्मचारियों के खाते",
        list: [
          "नगर निगम अधिकारी “कर्मचारी कोड” खोलकर इलेक्ट्रीशियन या क्षेत्र कर्मचारी के लिए कोड बनाते हैं।",
          "इलेक्ट्रीशियन या क्षेत्र कर्मचारी विभागीय लॉगिन खोलें, अपनी भूमिका चुनें, पंजीकरण दबाएँ और वह कोड लिखें।",
          "हर कोड 7 दिन के भीतर, एक ही व्यक्ति के लिए काम करता है।",
        ],
      },
      {
        heading: "पढ़ना आसान बनाना",
        body: [
          "सबसे ऊपर की पट्टी में अक्षरों का आकार (A-, A, A+), गहरा कंट्रास्ट, हल्के और गहरे रंग, और हिंदी या अंग्रेज़ी मिलती है। फ़ोन पर ये मेनू में हैं।",
        ],
      },
    ],
  },
  accessibility: {
    title: "सुगम्यता विवरण",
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
          "स्थिति और प्राथमिकता शब्द और चिह्न दोनों से, सिर्फ़ रंग से कभी नहीं।",
          "मानचित्र की हर शिकायत सूची में भी मिलती है।",
          "पूरा ऐप हिंदी और अंग्रेज़ी दोनों में।",
          "जिन्होंने अपने डिवाइस पर कम हलचल चुनी है, उनके लिए बहुत कम एनिमेशन।",
        ],
      },
    ],
  },
  privacy: {
    title: "गोपनीयता नीति",
    subtitle: "यह प्रोटोटाइप आपके डेटा का क्या करता है",
    sections: [
      {
        heading: "क्या सहेजा जाता है",
        body: ["सिविककेयर आपका नाम, ईमेल और भूमिका, शिकायत में लिखी बात, जोड़ी गई फ़ोटो और मानचित्र पर चुना गया स्थान सहेजता है।"],
      },
      {
        heading: "सबको क्या दिखता है",
        body: ["सार्वजनिक मानचित्र पर शिकायत का विवरण, प्रकार, स्थिति, स्थान, फ़ोटो और समर्थकों की संख्या दिखती है। ईमेल पता नहीं दिखता।"],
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
