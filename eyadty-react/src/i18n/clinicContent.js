// Curated display translations for the clinic's demonstration catalog. Keep API
// values and editor drafts unchanged; unknown/user-authored text stays verbatim.
const entries = [
  ['General Medicine', 'الطب العام'],
  ['Cardiology', 'أمراض القلب'],
  ['Dermatology', 'الأمراض الجلدية'],
  ['Pediatrics', 'طب الأطفال'],
  ['Orthopedics', 'العظام والمفاصل'],
  ['Neurology', 'الأعصاب'],
  ['Obstetrics and Gynecology', 'النسائية والتوليد'],
  ['Ophthalmology', 'طب العيون'],
  ['Ear, Nose and Throat', 'الأنف والأذن والحنجرة'],
  ['Dentistry', 'طب الأسنان'],
  ['Endocrinology', 'الغدد الصماء'],
  ['Urology', 'المسالك البولية'],
  ['Primary care, routine consultations, preventive checkups, and ongoing follow-up for adult patients.', 'رعاية أولية واستشارات دورية وفحوصات وقائية ومتابعة مستمرة للمرضى البالغين.'],
  ['Cardiology consultations, cardiovascular follow-up, and preventive heart-health appointments.', 'استشارات أمراض القلب ومتابعة صحة القلب والأوعية الدموية ومواعيد وقائية لصحة القلب.'],
  ['Appointments for skin, hair, and nail concerns, with individual follow-up and routine dermatology consultations.', 'مواعيد لمشكلات الجلد والشعر والأظافر، مع متابعة فردية واستشارات جلدية دورية.'],
  ['General pediatric consultations, child wellness visits, and follow-up appointments for children and adolescents.', 'استشارات عامة في طب الأطفال وزيارات لمتابعة صحة الطفل ومواعيد متابعة للأطفال والمراهقين.'],
  ['Consultations for bones, joints, and movement-related concerns, including sports and orthopedic follow-up visits.', 'استشارات لمشكلات العظام والمفاصل والحركة، تشمل الإصابات الرياضية وزيارات متابعة العظام.'],
  ['Neurology consultations and follow-up appointments for patients with nervous-system concerns.', 'استشارات في طب الأعصاب ومواعيد متابعة للمرضى الذين يعانون من مشكلات الجهاز العصبي.'],
  ["Women's health consultations, routine gynecology appointments, and prenatal follow-up visits.", 'استشارات لصحة المرأة ومواعيد نسائية دورية وزيارات متابعة الحمل.'],
  ['Eye-health consultations, routine vision-related appointments, and ophthalmology follow-up visits.', 'استشارات لصحة العين ومواعيد دورية لمشكلات الإبصار وزيارات متابعة طب العيون.'],
  ['Consultations for ear, nose, throat, and related concerns, with routine assessments and follow-up visits.', 'استشارات لمشكلات الأنف والأذن والحنجرة، مع تقييمات دورية وزيارات متابعة.'],
  ['Dental consultations, preventive dental appointments, and restorative and orthodontic assessment visits.', 'استشارات أسنان ومواعيد وقائية وزيارات لتقييم ترميم الأسنان وتقويمها.'],
  ['Endocrinology consultations and follow-up appointments for hormone, thyroid, and metabolic-health concerns.', 'استشارات الغدد الصماء ومواعيد متابعة لمشكلات الهرمونات والغدة الدرقية وصحة الأيض.'],
  ['Urology consultations and routine follow-up appointments for urinary-system and related health concerns.', 'استشارات المسالك البولية ومواعيد متابعة دورية لمشكلات الجهاز البولي والمشكلات الصحية المرتبطة به.'],
  ['Family Medicine', 'طب الأسرة'], ['Internal Medicine', 'الطب الباطني'],
  ['Preventive Care', 'الرعاية الوقائية'], ['Adult Primary Care', 'الرعاية الأولية للبالغين'],
  ['Clinical Cardiology', 'طب القلب السريري'], ['Cardiovascular Follow-up', 'متابعة القلب والأوعية الدموية'],
  ['Heart Rhythm Consultations', 'استشارات اضطرابات نظم القلب'], ['Preventive Cardiology', 'طب القلب الوقائي'],
  ['General Dermatology', 'الأمراض الجلدية العامة'], ['Skin and Hair Consultations', 'استشارات الجلد والشعر'],
  ['Dermatology Follow-up', 'متابعة الأمراض الجلدية'], ['Pediatric Skin Consultations', 'استشارات جلدية للأطفال'],
  ['General Pediatrics', 'طب الأطفال العام'], ['Child Wellness', 'صحة الطفل'],
  ['Adolescent Medicine', 'طب المراهقين'], ['Pediatric Follow-up', 'متابعة طب الأطفال'],
  ['General Orthopedics', 'طب العظام العام'], ['Sports and Joint Consultations', 'استشارات الإصابات الرياضية والمفاصل'],
  ['Spine Consultations', 'استشارات العمود الفقري'], ['Orthopedic Follow-up', 'متابعة العظام والمفاصل'],
  ['General Neurology', 'طب الأعصاب العام'], ['Headache Consultations', 'استشارات الصداع'],
  ['Neurological Follow-up', 'متابعة الأعصاب'], ['Movement Consultations', 'استشارات اضطرابات الحركة'],
  ["Women's Health", 'صحة المرأة'], ['Prenatal Consultations', 'استشارات الحمل'],
  ['Gynecology Follow-up', 'متابعة الأمراض النسائية'], ['General Ophthalmology', 'طب العيون العام'],
  ['Routine Eye Consultations', 'استشارات العيون الدورية'], ['Vision Follow-up', 'متابعة الإبصار'],
  ['Pediatric Eye Consultations', 'استشارات عيون الأطفال'], ['General ENT', 'طب الأنف والأذن والحنجرة العام'],
  ['Ear and Hearing Consultations', 'استشارات الأذن والسمع'], ['Nose and Sinus Consultations', 'استشارات الأنف والجيوب الأنفية'],
  ['Throat and Voice Consultations', 'استشارات الحنجرة والصوت'], ['General Dentistry', 'طب الأسنان العام'],
  ['Restorative Dentistry', 'ترميم الأسنان'], ['Preventive Dentistry', 'طب الأسنان الوقائي'],
  ['Orthodontic Consultations', 'استشارات تقويم الأسنان'], ['General Endocrinology', 'طب الغدد الصماء العام'],
  ['Thyroid Consultations', 'استشارات الغدة الدرقية'], ['Diabetes Follow-up', 'متابعة السكري'],
  ['Metabolic Health Consultations', 'استشارات صحة الأيض'], ['General Urology', 'طب المسالك البولية العام'],
  ['Urinary Health Consultations', 'استشارات صحة الجهاز البولي'], ['Urology Follow-up', 'متابعة المسالك البولية'],
  ['Kidney Stone Consultations', 'استشارات حصوات الكلى'],
  ['Dr. Saif Khalil', 'د. سيف خليل'], ['Dr. Reem Haddad', 'د. ريم حداد'],
  ['Dr. Omar Nasser', 'د. عمر ناصر'], ['Dr. Hala Mansour', 'د. هالة منصور'],
  ['Dr. Yazan Darwish', 'د. يزن درويش'], ['Dr. Lina Sabbagh', 'د. لينا صباغ'],
  ['Dr. Ahmad Rashid', 'د. أحمد راشد'], ['Dr. Dana Khatib', 'د. دانا خطيب'],
  ['Dr. Nour Saleh', 'د. نور صالح'], ['Dr. Tareq Hamdan', 'د. طارق حمدان'],
  ['Dr. Rana Zaid', 'د. رنا زيد'], ['Dr. Sami Kanaan', 'د. سامي كنعان'],
  ['Dr. Maya Abu Nasser', 'د. مايا أبو ناصر'], ['Dr. Laith Shahin', 'د. ليث شاهين'],
  ['Dr. Farah Qasem', 'د. فرح قاسم'], ['Dr. Basel Awad', 'د. باسل عوض'],
  ['Dr. Kareem Hamdan', 'د. كريم حمدان'], ['Dr. Salma Younis', 'د. سلمى يونس'],
  ['Dr. Husam Jaber', 'د. حسام جابر'], ['Dr. Razan Mousa', 'د. رزان موسى'],
  ['Dr. Rami Khoury', 'د. رامي خوري'], ['Dr. Heba Naji', 'د. هبة ناجي'],
  ['Dr. Adel Taha', 'د. عادل طه'], ['Dr. Maram Hassan', 'د. مرام حسن'],
  ['Dr. Aya Jarrar', 'د. آية جرار'], ['Dr. Leen Salim', 'د. لين سليم'],
  ['Dr. Sara Mahmoud', 'د. سارة محمود'], ['Dr. Dalia Naser', 'د. داليا ناصر'],
  ['Dr. Fadi Haddad', 'د. فادي حداد'], ['Dr. Yara Suleiman', 'د. يارا سليمان'],
  ['Dr. Mahmoud Khalaf', 'د. محمود خلف'], ['Dr. Amal Rashdan', 'د. أمل رشدان'],
  ['Dr. Anas Obeid', 'د. أنس عبيد'], ['Dr. Noor Barakat', 'د. نور بركات'],
  ['Dr. Walid Khatib', 'د. وليد خطيب'], ['Dr. Ruba Qudah', 'د. ربا قضاة'],
  ['Dr. Yousef Najjar', 'د. يوسف نجار'], ['Dr. Hind Issa', 'د. هند عيسى'],
  ['Dr. Malek Salem', 'د. مالك سالم'], ['Dr. Jana Hamdan', 'د. جنى حمدان'],
  ['Dr. Baraa Awad', 'د. براء عوض'], ['Dr. Shatha Jamil', 'د. شذى جميل'],
  ['Dr. Mazen Qasem', 'د. مازن قاسم'], ['Dr. Layan Mousa', 'د. ليان موسى'],
  ['Dr. Rashed Odeh', 'د. راشد عودة'], ['Dr. Lama Nasser', 'د. لمى ناصر'],
  ['Dr. Faisal Zaid', 'د. فيصل زيد'], ['Dr. Rania Jaber', 'د. رانيا جابر'],
]

const normalize = value => value.trim().replace(/\s+/g, ' ').toLowerCase()
const catalog = new Map(entries.flatMap(([en, ar]) => [[normalize(en), { en, ar }], [normalize(ar), { en, ar }]]))
const demoBio = /^Fictional Eyadty demonstration profile\. (.+) appointments with a (\d+)-minute visit duration\. Available Sunday through Thursday, with a scheduled break between clinic sessions\.$/

export function localizeClinicContent(value, language) {
  if (typeof value !== 'string') return value
  const entry = catalog.get(normalize(value))
  if (entry) return language === 'ar' ? entry.ar : entry.en
  const bio = value.match(demoBio)
  if (language === 'ar' && bio && catalog.has(normalize(bio[1]))) {
    return `ملف تجريبي توضيحي لعيادتي. مواعيد ${localizeClinicContent(bio[1], 'ar')} بمدة زيارة ${bio[2]} دقيقة. متاح من الأحد إلى الخميس، مع استراحة محددة بين فترات العمل.`
  }
  return value
}

export function matchesClinicSearch(search, ...values) {
  const text = values.flatMap(value => [value, localizeClinicContent(value, 'ar'), localizeClinicContent(value, 'en')]).join(' ')
  return normalize(text).includes(normalize(search))
}
