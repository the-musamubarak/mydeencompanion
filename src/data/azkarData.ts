export interface Dhikr {
  id: number;
  arabic: string;
  translation: string;
  transliteration: string;
  count: number;
  benefit?: string;
  reference?: string;
}

export interface AzkarCategory {
  id: string;
  name: string;
  arabicName: string;
  icon: string;
  azkar: Dhikr[];
}

export const morningAzkar: AzkarCategory = {
  id: 'morning',
  name: 'Morning Azkar',
  arabicName: 'أذكار الصباح',
  icon: 'sunrise',
  azkar: [
    {
      id: 1,
      arabic: 'أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ. اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَن ذَا الَّذِي يَشْفَعُ عِندَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِّنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ',
      translation: 'Allah - there is no deity except Him, the Ever-Living, the Sustainer of existence. Neither drowsiness overtakes Him nor sleep. To Him belongs whatever is in the heavens and whatever is on the earth. Who is it that can intercede with Him except by His permission? He knows what is before them and what will be after them, and they encompass not a thing of His knowledge except for what He wills. His Kursi extends over the heavens and the earth, and their preservation tires Him not. And He is the Most High, the Most Great.',
      transliteration: "Allahu la ilaha illa huwal hayyul qayyum. La ta'khudhuhoo sinatun wa la nawm. Lahoo ma fis-samawati wa ma fil-ard. Man dhal-ladhi yashfa'u 'indahoo illa bi-idhnih. Ya'lamu ma bayna aydeehim wa ma khalfahum. Wa la yuheetoona bi shay'im-min 'ilmihee illa bima sha'. Wasi'a kursiyyuhus-samawati wal-ard. Wa la ya'ooduhu hifdhuhumaa. Wa huwal 'aliyyul 'adheem.",
      count: 1,
      benefit: 'Whoever recites it in the morning will be protected from the Jinn until evening, and whoever recites it in the evening will be protected until morning.',
      reference: 'Al-Baqarah 2:255'
    },
    {
      id: 2,
      arabic: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ. قُلْ هُوَ اللَّهُ أَحَدٌ ﴿١﴾ اللَّهُ الصَّمَدُ ﴿٢﴾ لَمْ يَلِدْ وَلَمْ يُولَدْ ﴿٣﴾ وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ ﴿٤﴾',
      translation: 'Say, "He is Allah, [who is] One, Allah, the Eternal Refuge. He neither begets nor is born, Nor is there to Him any equivalent."',
      transliteration: "Bismillahir-Rahmanir-Raheem. Qul huwal-lahu ahad. Allahus-samad. Lam yalid wa lam yoolad. Wa lam yakun lahu kufuwan ahad.",
      count: 3,
      benefit: 'Recited three times in the morning and evening will suffice you in all things.',
      reference: 'Surah Al-Ikhlas 112'
    },
    {
      id: 3,
      arabic: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ. قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ﴿١﴾ مِن شَرِّ مَا خَلَقَ ﴿٢﴾ وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ ﴿٣﴾ وَمِن شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ ﴿٤﴾ وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ ﴿٥﴾',
      translation: 'Say, "I seek refuge in the Lord of daybreak, From the evil of that which He created, And from the evil of darkness when it settles, And from the evil of the blowers in knots, And from the evil of an envier when he envies."',
      transliteration: "Bismillahir-Rahmanir-Raheem. Qul a'oodhu bi rabbil-falaq. Min sharri ma khalaq. Wa min sharri ghasiqin idha waqab. Wa min sharrin-naffathati fil-'uqad. Wa min sharri hasidin idha hasad.",
      count: 3,
      reference: 'Surah Al-Falaq 113'
    },
    {
      id: 4,
      arabic: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ. قُلْ أَعُوذُ بِرَبِّ النَّاسِ ﴿١﴾ مَلِكِ النَّاسِ ﴿٢﴾ إِلَٰهِ النَّاسِ ﴿٣﴾ مِن شَرِّ الْوَسْوَاسِ الْخَنَّاسِ ﴿٤﴾ الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ ﴿٥﴾ مِنَ الْجِنَّةِ وَالنَّاسِ ﴿٦﴾',
      translation: 'Say, "I seek refuge in the Lord of mankind, The Sovereign of mankind, The God of mankind, From the evil of the retreating whisperer, Who whispers [evil] into the breasts of mankind, From among the jinn and mankind."',
      transliteration: "Bismillahir-Rahmanir-Raheem. Qul a'oodhu bi rabbin-naas. Malikin-naas. Ilaahin-naas. Min sharril-waswaasil-khannaas. Alladhee yuwaswisu fee sudoorin-naas. Minal-jinnati wan-naas.",
      count: 3,
      reference: 'Surah An-Nas 114'
    },
    {
      id: 5,
      arabic: 'أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ. رَبِّ أَسْأَلُكَ خَيْرَ مَا فِي هَذَا الْيَوْمِ وَخَيْرَ مَا بَعْدَهُ، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِي هَذَا الْيَوْمِ وَشَرِّ مَا بَعْدَهُ، رَبِّ أَعُوذُ بِكَ مِنَ الْكَسَلِ وَسُوءِ الْكِبَرِ، رَبِّ أَعُوذُ بِكَ مِنْ عَذَابٍ فِي النَّارِ وَعَذَابٍ فِي الْقَبْرِ',
      translation: 'We have reached the morning and at this very time all sovereignty belongs to Allah. All praise is for Allah. None has the right to be worshipped except Allah, alone, without partner. To Him belongs all sovereignty and praise, and He is over all things omnipotent. My Lord, I ask You for the good of this day and the good of what follows it, and I seek refuge in You from the evil of this day and the evil of what follows it. My Lord, I seek refuge in You from laziness and the misery of old age. My Lord, I seek refuge in You from punishment in the Hellfire and punishment in the grave.',
      transliteration: "Asbahna wa asbahal-mulku lillah, walhamdu lillah, la ilaha illallahu wahdahu la shareeka lah, lahul-mulku wa lahul-hamd, wa huwa 'ala kulli shay'in qadeer. Rabbi as'aluka khayra ma fee hadhal-yawmi wa khayra ma ba'dah, wa a'oodhu bika min sharri ma fee hadhal-yawmi wa sharri ma ba'dah. Rabbi a'oodhu bika minal-kasali wa soo'il-kibar. Rabbi a'oodhu bika min 'adhabin fin-naari wa 'adhabin fil-qabr.",
      count: 1,
      reference: 'Muslim'
    },
    {
      id: 6,
      arabic: 'اللَّهُمَّ بِكَ أَصْبَحْنَا، وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ النُّشُورُ',
      translation: 'O Allah, by Your grace we have reached the morning, and by Your grace we reach the evening, by Your grace we live, and by Your grace we die, and unto You is the resurrection.',
      transliteration: "Allahumma bika asbahna, wa bika amsayna, wa bika nahya, wa bika namootu, wa ilaykan-nushoor.",
      count: 1,
      reference: 'At-Tirmidhi'
    },
    {
      id: 7,
      arabic: 'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ لَكَ بِذَنْبِي، فَاغْفِرْ لِي؛ فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ',
      translation: 'O Allah, You are my Lord, none has the right to be worshipped except You. You created me and I am Your servant, and I abide to Your covenant and promise as best I can. I seek refuge in You from the evil of what I have done. I acknowledge Your favor upon me, and I acknowledge my sin, so forgive me, for verily none can forgive sin except You.',
      transliteration: "Allahumma anta rabbee la ilaha illa ant, khalaqtanee wa ana 'abduk, wa ana 'ala 'ahdika wa wa'dika mas-tata't, a'oodhu bika min sharri ma sana't, aboo'u laka bi ni'matika 'alayya, wa aboo'u laka bi dhanbee, faghfir lee fa-innahu la yaghfirudh-dhunooba illa ant.",
      count: 1,
      benefit: 'Sayyid al-Istighfar (The Master of Seeking Forgiveness). Whoever says this in the morning with conviction and dies that day before evening, he will be among the people of Paradise.',
      reference: 'Al-Bukhari'
    },
    {
      id: 8,
      arabic: 'اللَّهُمَّ إِنِّي أَصْبَحْتُ أُشْهِدُكَ، وَأُشْهِدُ حَمَلَةَ عَرْشِكَ، وَمَلَائِكَتَكَ، وَجَمِيعَ خَلْقِكَ، أَنَّكَ أَنْتَ اللهُ لَا إِلَهَ إِلَّا أَنْتَ وَحْدَكَ لَا شَرِيكَ لَكَ، وَأَنَّ مُحَمَّدًا عَبْدُكَ وَرَسُولُكَ',
      translation: 'O Allah, verily I have reached the morning and I call upon You, the bearers of Your throne, Your angels, and all of Your creation to witness that You are Allah, none has the right to be worshipped except You, alone, without partner, and that Muhammad is Your servant and Messenger.',
      transliteration: "Allahumma innee asbahtu ushhiduka, wa ushhidu hamalata 'arshika, wa mala'ikatika, wa jamee'a khalqika, annaka antallahu la ilaha illa anta wahdaka la shareeka lak, wa anna Muhammadan 'abduka wa rasooluk.",
      count: 4,
      benefit: 'Whoever says this four times, Allah will free him from the Hellfire.',
      reference: 'Abu Dawud'
    },
    {
      id: 9,
      arabic: 'اللَّهُمَّ مَا أَصْبَحَ بِي مِنْ نِعْمَةٍ أَوْ بِأَحَدٍ مِنْ خَلْقِكَ فَمِنْكَ وَحْدَكَ لَا شَرِيكَ لَكَ، فَلَكَ الْحَمْدُ وَلَكَ الشُّكْرُ',
      translation: 'O Allah, what blessing I or any of Your creation have risen upon, is from You alone, without partner, so for You is all praise and unto You all thanks.',
      transliteration: "Allahumma ma asbaha bee min ni'matin aw bi ahadin min khalqika faminka wahdaka la shareeka lak, falakal-hamdu wa lakash-shukr.",
      count: 1,
      benefit: 'Whoever says this in the morning has fulfilled his obligation to give thanks for that day.',
      reference: 'Abu Dawud'
    },
    {
      id: 10,
      arabic: 'اللَّهُمَّ عَافِنِي فِي بَدَنِي، اللَّهُمَّ عَافِنِي فِي سَمْعِي، اللَّهُمَّ عَافِنِي فِي بَصَرِي، لَا إِلَهَ إِلَّا أَنْتَ. اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْكُفْرِ، وَالْفَقْرِ، وَأَعُوذُ بِكَ مِنْ عَذَابِ الْقَبْرِ، لَا إِلَهَ إِلَّا أَنْتَ',
      translation: 'O Allah, grant my body health. O Allah, grant my hearing health. O Allah, grant my sight health. None has the right to be worshipped except You. O Allah, I seek refuge in You from disbelief and poverty, and I seek refuge in You from the punishment of the grave. None has the right to be worshipped except You.',
      transliteration: "Allahumma 'afinee fee badanee, Allahumma 'afinee fee sam'ee, Allahumma 'afinee fee basaree, la ilaha illa ant. Allahumma innee a'oodhu bika minal-kufri, wal-faqri, wa a'oodhu bika min 'adhabil-qabr, la ilaha illa ant.",
      count: 3,
      reference: 'Abu Dawud'
    },
    {
      id: 11,
      arabic: 'حَسْبِيَ اللهُ لَا إِلَهَ إِلَّا هُوَ، عَلَيْهِ تَوَكَّلْتُ، وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ',
      translation: 'Allah is sufficient for me. There is no deity except Him. I have placed my trust in Him, and He is the Lord of the Mighty Throne.',
      transliteration: "Hasbiyallahu la ilaha illa huwa, 'alayhi tawakkalt, wa huwa rabbul-'arshil-'adheem.",
      count: 7,
      benefit: 'Allah will grant whoever says this seven times in the morning and evening whatever he desires from this world or the next.',
      reference: 'Ibn As-Sunni, Abu Dawud'
    },
    {
      id: 12,
      arabic: 'بِسْمِ اللهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ، وَهُوَ السَّمِيعُ الْعَلِيمُ',
      translation: 'In the name of Allah, with whose name nothing on earth or in the heavens can cause harm, and He is the All-Hearing, the All-Knowing.',
      transliteration: "Bismillahil-ladhee la yadurru ma'as-mihi shay'un fil-ardi wa la fis-sama', wa huwas-samee'ul-'aleem.",
      count: 3,
      benefit: 'Whoever says this three times in the morning and evening, nothing will harm him.',
      reference: 'At-Tirmidhi, Abu Dawud'
    },
    {
      id: 13,
      arabic: 'رَضِيتُ بِاللهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ صَلَّى اللهُ عَلَيْهِ وَسَلَّمَ نَبِيًّا',
      translation: 'I am pleased with Allah as my Lord, with Islam as my religion and with Muhammad (peace be upon him) as my Prophet.',
      transliteration: "Radheetu billahi rabba, wa bil-Islami deena, wa bi Muhammadin sallallahu 'alayhi wa sallama nabiyya.",
      count: 3,
      benefit: 'Whoever says this three times in the morning and evening, it is a right upon Allah to please him on the Day of Resurrection.',
      reference: 'Ahmad, An-Nasa\'i, Ibn Hibban'
    },
    {
      id: 14,
      arabic: 'يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ، أَصْلِحْ لِي شَأْنِي كُلَّهُ، وَلَا تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ',
      translation: 'O Ever Living, O Self-Subsisting and Supporter of all, by Your mercy I seek assistance, rectify for me all of my affairs and do not leave me to myself, even for the blink of an eye.',
      transliteration: "Ya Hayyu ya Qayyoom, bi rahmatika astagheethu, aslih lee sha'nee kullah, wa la takilnee ila nafsee tarfata 'ayn.",
      count: 1,
      reference: 'Al-Hakim'
    },
    {
      id: 15,
      arabic: 'أَصْبَحْنَا عَلَى فِطْرَةِ الْإِسْلَامِ، وَعَلَى كَلِمَةِ الْإِخْلَاصِ، وَعَلَى دِينِ نَبِيِّنَا مُحَمَّدٍ صَلَّى اللهُ عَلَيْهِ وَسَلَّمَ، وَعَلَى مِلَّةِ أَبِينَا إِبْرَاهِيمَ، حَنِيفًا مُسْلِمًا وَمَا كَانَ مِنَ الْمُشْرِكِينَ',
      translation: 'We rise upon the fitrah of Islam, and the word of pure faith, and upon the religion of our Prophet Muhammad (peace be upon him), and the religion of our forefather Ibrahim, who was a Muslim and of true faith and was not of those who associate others with Allah.',
      transliteration: "Asbahna 'ala fitratil-Islam, wa 'ala kalimatil-ikhlas, wa 'ala deeni nabiyyina Muhammadin sallallahu 'alayhi wa sallam, wa 'ala millati abeena Ibraheema, haneefan Musliman wa ma kana minal-mushrikeen.",
      count: 1,
      reference: 'Ahmad'
    },
    {
      id: 16,
      arabic: 'سُبْحَانَ اللهِ وَبِحَمْدِهِ',
      translation: 'Glory is to Allah and praise is to Him.',
      transliteration: "Subhanallahi wa bihamdih.",
      count: 100,
      benefit: 'Whoever says this one hundred times in the morning and evening will not be surpassed on the Day of Resurrection by anyone with better than what he has brought, except for one who has said what he has said or more.',
      reference: 'Muslim'
    },
    {
      id: 17,
      arabic: 'لَا إِلَهَ إِلَّا اللهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',
      translation: 'None has the right to be worshipped except Allah, alone, without partner. To Him belongs all sovereignty and praise, and He is over all things omnipotent.',
      transliteration: "La ilaha illallahu wahdahu la shareeka lah, lahul-mulku wa lahul-hamd, wa huwa 'ala kulli shay'in qadeer.",
      count: 10,
      benefit: 'Whoever says this ten times will have the reward of freeing four slaves from the children of Ismail, and one hundred good deeds will be written for him, one hundred sins will be wiped away, and he will be protected from the devil until evening.',
      reference: 'Al-Bukhari, Muslim'
    },
    {
      id: 18,
      arabic: 'لَا إِلَهَ إِلَّا اللهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، يُحْيِي وَيُمِيتُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',
      translation: 'None has the right to be worshipped except Allah, alone, without partner. To Him belongs all sovereignty and praise. He gives life and causes death, and He is over all things omnipotent.',
      transliteration: "La ilaha illallahu wahdahu la shareeka lah, lahul-mulku wa lahul-hamd, yuhyee wa yumeetu, wa huwa 'ala kulli shay'in qadeer.",
      count: 100,
      benefit: 'Whoever says this one hundred times will have a protection from the devil throughout the day until evening.',
      reference: 'At-Tirmidhi, An-Nasa\'i'
    },
    {
      id: 19,
      arabic: 'سُبْحَانَ اللهِ وَبِحَمْدِهِ عَدَدَ خَلْقِهِ، وَرِضَا نَفْسِهِ، وَزِنَةَ عَرْشِهِ، وَمِدَادَ كَلِمَاتِهِ',
      translation: 'Glory is to Allah and praise is to Him, by the multitude of His creation, by His pleasure, by the weight of His Throne, and by the extent of His Words.',
      transliteration: "Subhanallahi wa bihamdihi 'adada khalqihi, wa rida nafsih, wa zinata 'arshih, wa midada kalimatih.",
      count: 3,
      benefit: 'These words are better than what one could achieve by saying ordinary glorification from Fajr until mid-morning.',
      reference: 'Muslim'
    },
    {
      id: 20,
      arabic: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا',
      translation: 'O Allah, I ask You for beneficial knowledge, goodly provision and acceptable deeds.',
      transliteration: "Allahumma innee as'aluka 'ilman nafi'a, wa rizqan tayyiba, wa 'amalan mutaqabbala.",
      count: 1,
      benefit: 'Said in the morning after Fajr prayer.',
      reference: 'Ibn Majah'
    },
    {
      id: 21,
      arabic: 'أَسْتَغْفِرُ اللهَ وَأَتُوبُ إِلَيْهِ',
      translation: 'I seek forgiveness from Allah and repent to Him.',
      transliteration: "Astaghfirullaha wa atoobu ilayh.",
      count: 100,
      benefit: 'The Prophet (peace be upon him) used to seek forgiveness from Allah more than seventy times a day.',
      reference: 'Al-Bukhari'
    },
    {
      id: 22,
      arabic: 'اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ',
      translation: 'O Allah, send prayers and peace upon our Prophet Muhammad.',
      transliteration: "Allahumma salli wa sallim 'ala nabiyyina Muhammad.",
      count: 10,
      benefit: 'Whoever sends blessings upon me ten times in the morning and ten times in the evening will have my intercession on the Day of Resurrection.',
      reference: 'At-Tabarani'
    }
  ]
};

export const eveningAzkar: AzkarCategory = {
  id: 'evening',
  name: 'Evening Azkar',
  arabicName: 'أذكار المساء',
  icon: 'crescent',
  azkar: [
    {
      id: 1,
      arabic: 'أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ. اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَن ذَا الَّذِي يَشْفَعُ عِندَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِّنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ',
      translation: 'Allah - there is no deity except Him, the Ever-Living, the Sustainer of existence. Neither drowsiness overtakes Him nor sleep. To Him belongs whatever is in the heavens and whatever is on the earth. Who is it that can intercede with Him except by His permission? He knows what is before them and what will be after them, and they encompass not a thing of His knowledge except for what He wills. His Kursi extends over the heavens and the earth, and their preservation tires Him not. And He is the Most High, the Most Great.',
      transliteration: "Allahu la ilaha illa huwal hayyul qayyum. La ta'khudhuhoo sinatun wa la nawm. Lahoo ma fis-samawati wa ma fil-ard. Man dhal-ladhi yashfa'u 'indahoo illa bi-idhnih. Ya'lamu ma bayna aydeehim wa ma khalfahum. Wa la yuheetoona bi shay'im-min 'ilmihee illa bima sha'. Wasi'a kursiyyuhus-samawati wal-ard. Wa la ya'ooduhu hifdhuhumaa. Wa huwal 'aliyyul 'adheem.",
      count: 1,
      benefit: 'Whoever recites it in the evening will be protected from the Jinn until morning.',
      reference: 'Al-Baqarah 2:255'
    },
    {
      id: 2,
      arabic: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ. قُلْ هُوَ اللَّهُ أَحَدٌ ﴿١﴾ اللَّهُ الصَّمَدُ ﴿٢﴾ لَمْ يَلِدْ وَلَمْ يُولَدْ ﴿٣﴾ وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ ﴿٤﴾',
      translation: 'Say, "He is Allah, [who is] One, Allah, the Eternal Refuge. He neither begets nor is born, Nor is there to Him any equivalent."',
      transliteration: "Bismillahir-Rahmanir-Raheem. Qul huwal-lahu ahad. Allahus-samad. Lam yalid wa lam yoolad. Wa lam yakun lahu kufuwan ahad.",
      count: 3,
      benefit: 'Recited three times in the morning and evening will suffice you in all things.',
      reference: 'Surah Al-Ikhlas 112'
    },
    {
      id: 3,
      arabic: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ. قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ﴿١﴾ مِن شَرِّ مَا خَلَقَ ﴿٢﴾ وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ ﴿٣﴾ وَمِن شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ ﴿٤﴾ وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ ﴿٥﴾',
      translation: 'Say, "I seek refuge in the Lord of daybreak, From the evil of that which He created, And from the evil of darkness when it settles, And from the evil of the blowers in knots, And from the evil of an envier when he envies."',
      transliteration: "Bismillahir-Rahmanir-Raheem. Qul a'oodhu bi rabbil-falaq. Min sharri ma khalaq. Wa min sharri ghasiqin idha waqab. Wa min sharrin-naffathati fil-'uqad. Wa min sharri hasidin idha hasad.",
      count: 3,
      reference: 'Surah Al-Falaq 113'
    },
    {
      id: 4,
      arabic: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ. قُلْ أَعُوذُ بِرَبِّ النَّاسِ ﴿١﴾ مَلِكِ النَّاسِ ﴿٢﴾ إِلَٰهِ النَّاسِ ﴿٣﴾ مِن شَرِّ الْوَسْوَاسِ الْخَنَّاسِ ﴿٤﴾ الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ ﴿٥﴾ مِنَ الْجِنَّةِ وَالنَّاسِ ﴿٦﴾',
      translation: 'Say, "I seek refuge in the Lord of mankind, The Sovereign of mankind, The God of mankind, From the evil of the retreating whisperer, Who whispers [evil] into the breasts of mankind, From among the jinn and mankind."',
      transliteration: "Bismillahir-Rahmanir-Raheem. Qul a'oodhu bi rabbin-naas. Malikin-naas. Ilaahin-naas. Min sharril-waswaasil-khannaas. Alladhee yuwaswisu fee sudoorin-naas. Minal-jinnati wan-naas.",
      count: 3,
      reference: 'Surah An-Nas 114'
    },
    {
      id: 5,
      arabic: 'أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ. رَبِّ أَسْأَلُكَ خَيْرَ مَا فِي هَذِهِ اللَّيْلَةِ وَخَيْرَ مَا بَعْدَهَا، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِي هَذِهِ اللَّيْلَةِ وَشَرِّ مَا بَعْدَهَا، رَبِّ أَعُوذُ بِكَ مِنَ الْكَسَلِ وَسُوءِ الْكِبَرِ، رَبِّ أَعُوذُ بِكَ مِنْ عَذَابٍ فِي النَّارِ وَعَذَابٍ فِي الْقَبْرِ',
      translation: 'We have reached the evening and at this very time all sovereignty belongs to Allah. All praise is for Allah. None has the right to be worshipped except Allah, alone, without partner. To Him belongs all sovereignty and praise, and He is over all things omnipotent. My Lord, I ask You for the good of this night and the good of what follows it, and I seek refuge in You from the evil of this night and the evil of what follows it. My Lord, I seek refuge in You from laziness and the misery of old age. My Lord, I seek refuge in You from punishment in the Hellfire and punishment in the grave.',
      transliteration: "Amsayna wa amsal-mulku lillah, walhamdu lillah, la ilaha illallahu wahdahu la shareeka lah, lahul-mulku wa lahul-hamd, wa huwa 'ala kulli shay'in qadeer. Rabbi as'aluka khayra ma fee hadhihil-laylati wa khayra ma ba'daha, wa a'oodhu bika min sharri ma fee hadhihil-laylati wa sharri ma ba'daha. Rabbi a'oodhu bika minal-kasali wa soo'il-kibar. Rabbi a'oodhu bika min 'adhabin fin-naari wa 'adhabin fil-qabr.",
      count: 1,
      reference: 'Muslim'
    },
    {
      id: 6,
      arabic: 'اللَّهُمَّ بِكَ أَمْسَيْنَا، وَبِكَ أَصْبَحْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ الْمَصِيرُ',
      translation: 'O Allah, by Your grace we have reached the evening, and by Your grace we reach the morning, by Your grace we live, and by Your grace we die, and unto You is the return.',
      transliteration: "Allahumma bika amsayna, wa bika asbahna, wa bika nahya, wa bika namootu, wa ilaykal-maseer.",
      count: 1,
      reference: 'At-Tirmidhi'
    },
    {
      id: 7,
      arabic: 'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ لَكَ بِذَنْبِي، فَاغْفِرْ لِي؛ فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ',
      translation: 'O Allah, You are my Lord, none has the right to be worshipped except You. You created me and I am Your servant, and I abide to Your covenant and promise as best I can. I seek refuge in You from the evil of what I have done. I acknowledge Your favor upon me, and I acknowledge my sin, so forgive me, for verily none can forgive sin except You.',
      transliteration: "Allahumma anta rabbee la ilaha illa ant, khalaqtanee wa ana 'abduk, wa ana 'ala 'ahdika wa wa'dika mas-tata't, a'oodhu bika min sharri ma sana't, aboo'u laka bi ni'matika 'alayya, wa aboo'u laka bi dhambee, faghfir lee fa-innahu la yaghfirudh-dhunooba illa ant.",
      count: 1,
      benefit: 'Sayyid al-Istighfar. Whoever says this in the evening with conviction and dies that night before morning, he will be among the people of Paradise.',
      reference: 'Al-Bukhari'
    },
    {
      id: 8,
      arabic: 'اللَّهُمَّ إِنِّي أَمْسَيْتُ أُشْهِدُكَ، وَأُشْهِدُ حَمَلَةَ عَرْشِكَ، وَمَلَائِكَتَكَ، وَجَمِيعَ خَلْقِكَ، أَنَّكَ أَنْتَ اللهُ لَا إِلَهَ إِلَّا أَنْتَ وَحْدَكَ لَا شَرِيكَ لَكَ، وَأَنَّ مُحَمَّدًا عَبْدُكَ وَرَسُولُكَ',
      translation: 'O Allah, verily I have reached the evening and I call upon You, the bearers of Your throne, Your angels, and all of Your creation to witness that You are Allah, none has the right to be worshipped except You, alone, without partner, and that Muhammad is Your servant and Messenger.',
      transliteration: "Allahumma innee amsaytu ushhiduka, wa ushhidu hamalata 'arshika, wa mala'ikatika, wa jamee'a khalqika, annaka antallahu la ilaha illa anta wahdaka la shareeka lak, wa anna Muhammadan 'abduka wa rasooluk.",
      count: 4,
      benefit: 'Whoever says this four times, Allah will free him from the Hellfire.',
      reference: 'Abu Dawud'
    },
    {
      id: 9,
      arabic: 'اللَّهُمَّ مَا أَمْسَى بِي مِنْ نِعْمَةٍ أَوْ بِأَحَدٍ مِنْ خَلْقِكَ فَمِنْكَ وَحْدَكَ لَا شَرِيكَ لَكَ، فَلَكَ الْحَمْدُ وَلَكَ الشُّكْرُ',
      translation: 'O Allah, what blessing I or any of Your creation have reached the evening with, is from You alone, without partner, so for You is all praise and unto You all thanks.',
      transliteration: "Allahumma ma amsa bee min ni'matin aw bi ahadin min khalqika faminka wahdaka la shareeka lak, falakal-hamdu wa lakash-shukr.",
      count: 1,
      benefit: 'Whoever says this in the evening has fulfilled his obligation to give thanks for that night.',
      reference: 'Abu Dawud'
    },
    {
      id: 10,
      arabic: 'اللَّهُمَّ عَافِنِي فِي بَدَنِي، اللَّهُمَّ عَافِنِي فِي سَمْعِي، اللَّهُمَّ عَافِنِي فِي بَصَرِي، لَا إِلَهَ إِلَّا أَنْتَ. اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْكُفْرِ، وَالْفَقْرِ، وَأَعُوذُ بِكَ مِنْ عَذَابِ الْقَبْرِ، لَا إِلَهَ إِلَّا أَنْتَ',
      translation: 'O Allah, grant my body health. O Allah, grant my hearing health. O Allah, grant my sight health. None has the right to be worshipped except You. O Allah, I seek refuge in You from disbelief and poverty, and I seek refuge in You from the punishment of the grave. None has the right to be worshipped except You.',
      transliteration: "Allahumma 'afinee fee badanee, Allahumma 'afinee fee sam'ee, Allahumma 'afinee fee basaree, la ilaha illa ant. Allahumma innee a'oodhu bika minal-kufri, wal-faqri, wa a'oodhu bika min 'adhabil-qabr, la ilaha illa ant.",
      count: 3,
      reference: 'Abu Dawud'
    },
    {
      id: 11,
      arabic: 'حَسْبِيَ اللهُ لَا إِلَهَ إِلَّا هُوَ، عَلَيْهِ تَوَكَّلْتُ، وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ',
      translation: 'Allah is sufficient for me. There is no deity except Him. I have placed my trust in Him, and He is the Lord of the Mighty Throne.',
      transliteration: "Hasbiyallahu la ilaha illa huwa, 'alayhi tawakkalt, wa huwa rabbul-'arshil-'adheem.",
      count: 7,
      benefit: 'Allah will grant whoever says this seven times in the morning and evening whatever he desires from this world or the next.',
      reference: 'Ibn As-Sunni, Abu Dawud'
    },
    {
      id: 12,
      arabic: 'بِسْمِ اللهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ، وَهُوَ السَّمِيعُ الْعَلِيمُ',
      translation: 'In the name of Allah, with whose name nothing on earth or in the heavens can cause harm, and He is the All-Hearing, the All-Knowing.',
      transliteration: "Bismillahil-ladhee la yadurru ma'as-mihi shay'un fil-ardi wa la fis-sama', wa huwas-samee'ul-'aleem.",
      count: 3,
      benefit: 'Whoever says this three times in the morning and evening, nothing will harm him.',
      reference: 'At-Tirmidhi, Abu Dawud'
    },
    {
      id: 13,
      arabic: 'رَضِيتُ بِاللهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ صَلَّى اللهُ عَلَيْهِ وَسَلَّمَ نَبِيًّا',
      translation: 'I am pleased with Allah as my Lord, with Islam as my religion and with Muhammad (peace be upon him) as my Prophet.',
      transliteration: "Radheetu billahi rabba, wa bil-Islami deena, wa bi Muhammadin sallallahu 'alayhi wa sallama nabiyya.",
      count: 3,
      benefit: 'Whoever says this three times, it is a right upon Allah to please him on the Day of Resurrection.',
      reference: 'Ahmad, An-Nasa\'i, Ibn Hibban'
    },
    {
      id: 14,
      arabic: 'يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ، أَصْلِحْ لِي شَأْنِي كُلَّهُ، وَلَا تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ',
      translation: 'O Ever Living, O Self-Subsisting and Supporter of all, by Your mercy I seek assistance, rectify for me all of my affairs and do not leave me to myself, even for the blink of an eye.',
      transliteration: "Ya Hayyu ya Qayyoom, bi rahmatika astagheethu, aslih lee sha'nee kullah, wa la takilnee ila nafsee tarfata 'ayn.",
      count: 1,
      reference: 'Al-Hakim'
    },
    {
      id: 15,
      arabic: 'أَمْسَيْنَا عَلَى فِطْرَةِ الْإِسْلَامِ، وَعَلَى كَلِمَةِ الْإِخْلَاصِ، وَعَلَى دِينِ نَبِيِّنَا مُحَمَّدٍ صَلَّى اللهُ عَلَيْهِ وَسَلَّمَ، وَعَلَى مِلَّةِ أَبِينَا إِبْرَاهِيمَ، حَنِيفًا مُسْلِمًا وَمَا كَانَ مِنَ الْمُشْرِكِينَ',
      translation: 'We have reached the evening upon the fitrah of Islam, and the word of pure faith, and upon the religion of our Prophet Muhammad (peace be upon him), and the religion of our forefather Ibrahim, who was a Muslim and of true faith and was not of those who associate others with Allah.',
      transliteration: "Amsayna 'ala fitratil-Islam, wa 'ala kalimatil-ikhlas, wa 'ala deeni nabiyyina Muhammadin sallallahu 'alayhi wa sallam, wa 'ala millati abeena Ibraheema, haneefan Musliman wa ma kana minal-mushrikeen.",
      count: 1,
      reference: 'Ahmad'
    },
    {
      id: 16,
      arabic: 'سُبْحَانَ اللهِ وَبِحَمْدِهِ',
      translation: 'Glory is to Allah and praise is to Him.',
      transliteration: "Subhanallahi wa bihamdih.",
      count: 100,
      benefit: 'Whoever says this one hundred times in the morning and evening will have his sins forgiven even if they are like the foam of the sea.',
      reference: 'Muslim'
    },
    {
      id: 17,
      arabic: 'لَا إِلَهَ إِلَّا اللهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',
      translation: 'None has the right to be worshipped except Allah, alone, without partner. To Him belongs all sovereignty and praise, and He is over all things omnipotent.',
      transliteration: "La ilaha illallahu wahdahu la shareeka lah, lahul-mulku wa lahul-hamd, wa huwa 'ala kulli shay'in qadeer.",
      count: 10,
      benefit: 'Whoever says this ten times will have the reward of freeing four slaves from the children of Ismail.',
      reference: 'Al-Bukhari, Muslim'
    },
    {
      id: 18,
      arabic: 'أَعُوذُ بِكَلِمَاتِ اللهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ',
      translation: 'I seek refuge in the perfect words of Allah from the evil of that which He has created.',
      transliteration: "A'oodhu bikalimatillahit-tammati min sharri ma khalaq.",
      count: 3,
      benefit: 'Whoever says this in the evening, no poisonous creature will harm him that night.',
      reference: 'Muslim'
    },
    {
      id: 19,
      arabic: 'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ، وَأَعُوذُ بِكَ مِنَ الْعَجْزِ وَالْكَسَلِ، وَأَعُوذُ بِكَ مِنَ الْجُبْنِ وَالْبُخْلِ، وَأَعُوذُ بِكَ مِنْ غَلَبَةِ الدَّيْنِ وَقَهْرِ الرِّجَالِ',
      translation: 'O Allah, I seek refuge in You from worry and grief, and I seek refuge in You from inability and laziness, and I seek refuge in You from cowardice and miserliness, and I seek refuge in You from being overcome by debt and being overpowered by men.',
      transliteration: "Allahumma innee a'oodhu bika minal-hammi wal-hazan, wa a'oodhu bika minal-'ajzi wal-kasal, wa a'oodhu bika minal-jubni wal-bukhl, wa a'oodhu bika min ghalabatid-dayni wa qahrir-rijaal.",
      count: 1,
      reference: 'Al-Bukhari'
    },
    {
      id: 20,
      arabic: 'أَسْتَغْفِرُ اللهَ وَأَتُوبُ إِلَيْهِ',
      translation: 'I seek forgiveness from Allah and repent to Him.',
      transliteration: "Astaghfirullaha wa atoobu ilayh.",
      count: 100,
      reference: 'Al-Bukhari'
    },
    {
      id: 21,
      arabic: 'اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ',
      translation: 'O Allah, send prayers and peace upon our Prophet Muhammad.',
      transliteration: "Allahumma salli wa sallim 'ala nabiyyina Muhammad.",
      count: 10,
      benefit: 'Whoever sends blessings upon me ten times in the evening will have my intercession on the Day of Resurrection.',
      reference: 'At-Tabarani'
    }
  ]
};

export const tasbeehPresets = [
  { id: 'subhanallah', arabic: 'سُبْحَانَ اللهِ', translation: 'Glory be to Allah', target: 33 },
  { id: 'alhamdulillah', arabic: 'الْحَمْدُ لِلَّهِ', translation: 'Praise be to Allah', target: 33 },
  { id: 'allahuakbar', arabic: 'اللهُ أَكْبَرُ', translation: 'Allah is the Greatest', target: 34 },
  { id: 'lailaha', arabic: 'لَا إِلَهَ إِلَّا اللهُ', translation: 'There is no god but Allah', target: 100 },
  { id: 'astaghfirullah', arabic: 'أَسْتَغْفِرُ اللهَ', translation: 'I seek forgiveness from Allah', target: 100 },
  { id: 'salawat', arabic: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ', translation: 'O Allah, send blessings upon Muhammad', target: 100 },
  { id: 'hawqala', arabic: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللهِ', translation: 'There is no power nor strength except with Allah', target: 100 },
  { id: 'takbeer', arabic: 'اللهُ أَكْبَرُ كَبِيرًا، وَالْحَمْدُ لِلَّهِ كَثِيرًا، وَسُبْحَانَ اللهِ بُكْرَةً وَأَصِيلًا', translation: 'Allah is the Greatest, much praise is for Allah, and Glory to Allah morning and evening', target: 33 },
];
