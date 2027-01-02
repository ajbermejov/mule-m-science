'use strict'
;(()=>{
const catalog=[
["Ventricular recovery in V3", "research.html#v3", "par q pair q I11-A cortes ventriculares onda t repolarización onda T ventricular recovery membrane voltage voltaje de membrana"],
["Lead II at 202 ms", "education.html#torso-ii", "tórax corazón derivación II electrodos electrocardiograma potenciales pierna brazo torso KCL 08 lead 2"],
["Compare ventricular gradients", "gradient.html", "gradiente ventricular fisiopatología repolarizacion"],
["Study 130", "estudio130-en.html", "estudio 130 medición pico maxima malla repolarización sonda"],
["Path length and speed", "track-a.html", "velocidad de conducción recorrido distancia propagación"],
["Class materials", "education.html#activities", "educación ejercicios fichas materiales clase prácticas"],
["Books and worked problems", "education.html#books", "libros manual problemas resueltos"],
["Study protocols", "research.html#projects", "investigación estudios protocolos"],
["01 Cardiac cell (full laboratory)", "https://ajbermejov.github.io/MULE-M/laboratorio.html?lang=en#celula", "Module 01 módulo 01 advanced lab"],
["02 Tissue propagation (full laboratory)", "https://ajbermejov.github.io/MULE-M/laboratorio.html?lang=en#tejido", "Module 02 módulo 02 advanced lab"],
["03 Bidomain (full laboratory)", "https://ajbermejov.github.io/MULE-M/laboratorio.html?lang=en#bidominio", "Module 03 módulo 03 advanced lab"],
["04 Torso potentials (full laboratory)", "https://ajbermejov.github.io/MULE-M/laboratorio.html?lang=en#torso", "Module 04 módulo 04 advanced lab"],
["05 Twelve leads (full laboratory)", "https://ajbermejov.github.io/MULE-M/laboratorio.html?lang=en#ecg", "Module 05 módulo 05 advanced lab"],
["06 Integrated ECG (full laboratory)", "https://ajbermejov.github.io/MULE-M/laboratorio.html?lang=en#integracion", "Module 06 módulo 06 advanced lab"],
["07 3D heart (full laboratory)", "https://ajbermejov.github.io/MULE-M/laboratorio.html?lang=en#corazon", "Module 07 módulo 07 advanced lab"],
["08 Heart and thorax (full laboratory)", "https://ajbermejov.github.io/MULE-M/laboratorio.html?lang=en#torax", "Module 08 módulo 08 advanced lab"],
["09 Multiscale integration (full laboratory)", "https://ajbermejov.github.io/MULE-M/laboratorio.html?lang=en#multiescala", "Module 09 módulo 09 advanced lab"],
["10 3D bidomain (full laboratory)", "https://ajbermejov.github.io/MULE-M/laboratorio.html?lang=en#bidominio3d", "Module 10 módulo 10 advanced lab"],
["11 Measured ECG (full laboratory)", "https://ajbermejov.github.io/MULE-M/laboratorio.html?lang=en#validacion", "Module 11 módulo 11 advanced lab"],
["12 Optimization (full laboratory)", "https://ajbermejov.github.io/MULE-M/laboratorio.html?lang=en#optimizacion", "Module 12 módulo 12 advanced lab"],
["13 Personalization (full laboratory)", "https://ajbermejov.github.io/MULE-M/laboratorio.html?lang=en#personalizacion", "Module 13 módulo 13 advanced lab"],
["14 Image-based anatomy (full laboratory)", "https://ajbermejov.github.io/MULE-M/laboratorio.html?lang=en#imagenes", "Module 14 módulo 14 advanced lab imaging anatomy"],
["15 Individual assessment (full laboratory)", "https://ajbermejov.github.io/MULE-M/laboratorio.html?lang=en#validacion3d", "Module 15 módulo 15 advanced lab"],
["16 3D fitting (full laboratory)", "https://ajbermejov.github.io/MULE-M/laboratorio.html?lang=en#optimizacion3d", "Module 16 módulo 16 advanced lab"],
["17 Paired prediction errors (full laboratory)", "https://ajbermejov.github.io/MULE-M/laboratorio.html?lang=en#clinica", "Module 17 módulo 17 advanced lab paired ECGs"],
["18 Simulated centers (full laboratory)", "https://ajbermejov.github.io/MULE-M/laboratorio.html?lang=en#multicentrica", "Module 18 módulo 18 advanced lab"],
["19 Simulated registry (full laboratory)", "https://ajbermejov.github.io/MULE-M/laboratorio.html?lang=en#prospectiva", "Module 19 módulo 19 advanced lab"],
["20 Simulated countries (full laboratory)", "https://ajbermejov.github.io/MULE-M/laboratorio.html?lang=en#internacional", "Module 20 módulo 20 advanced lab"],

 ['Study 130 · ST–T measurements','estudio130-en.html','87 matches ST T probe 60 ms slope time markers 80 ms peaks grid cell model ORd TP06'],
 ['Move the probe in Study 130','explorar130-en.html?caso=2','estudio 130 mover la sonda recording site case 2'],
 ['Study 130 · Four experiments','explorar130-en.html','recording poles probe sensitivity experimental timing resolution signals CSV'],
 ['Peak times in Study 130','explorar130-en.html?caso=3','estudio 130 picos 80 ms malla 72 case 3'],
 ['ST–T evidence','evidencia-en.html','results studies evidencia investigación datos'],
 ['Gₓ evidence','vasos-en.html#evidence','gx results investigación evidencia microcirculation'],
 ['Measuring repolarization','explorar-en.html','ST–T Gₓ Gx laboratory repolarization peak bipolar area'],
 ['ST–T peak prediction','educacion-st-en.html','ST T wave J point J* early levels timing slope maximum recovery simulation'],
 ['ST–T laboratory','laboratorio-st-en.html','ST T wave timing J* prediction mark mesh refinement'],
 ['Fixed charge and microcirculation','vasos-en.html','Gₓ Gx bipolar area electrode distance finite elements volumes'],
 ['Bipolar area laboratory','laboratorio-gx-en.html','Fixed charge Gx Gₓ cap height RT90 beats'],
 ['Module 02   Tissue propagation','tissue.html','Module 02 Propagation in cardiac tissue Conduction velocity diffusion fiber anisotropy tissue sheet Mitchell Schaeffer barrier activation'],
 ['Module 05   Equations for the 12 ECG leads','formation.html','Module 05 Formation of the 12 leads twelve electrode potentials ECG lead equations reference arm exchange Wilson matrix RA LA RL WCT module 08'],
 ['Module 12   Lead selection and model ranking','selection.html','Module 12 PTB-XL fifteen pairs of limb leads metrics Pearson MAE RMSE sensitivity KCL Gerach'],
 ['Ventricular gradient and APD90','gradient.html','O’Hara Rudy ORd 44 beats Problem 47 integral bipolar Gx activation marker'],
 ['APD islands and layers · Five KCL torsos','apd-islands.html#anatomy','APD islands layers KCL ventricular repolarization aVF V3 mesh refinement signed area islas capas anatomías'],
 ['Spatial sampling and wavefront localization', 'tissue.html#sampling', 'Module 02 muestreo espacial localización del frente de onda'],
 ['Sodium identifiability','sodium.html','sodium GNa INa NaV1.5 S1 S2 voltage clamp recovery conductance activation ENa Jacobian conductance density BR77 ORd TT06 paired stimuli'],
 ['Cardiac sodium identifiability guide','sodium-guide.html','sodium theory GNa conductance S1 S2 counterexamples identifiability sodium conductance and availability sodio'],
 ['Noise and the L-curve','l-curve.html','inverse problem ECGI Tikhonov regularization noise signal SNR angle beta β lambda λ L curve curva L'],
 ['Recovery maps and ECG nonuniqueness','inverse.html','Inverse problem recovery I11-A sensitivity RMS bounds lead tolerance'],
 ['T waves in all 12 leads','cell.html#profiles?grid=1','Module 01 twelve leads print comparison A4 Letter common scale signed peaks Endo M Epi APD90 T wave compare profiles grid import session CSV SVG'],
 ['ST displacement in twelve leads','st.html','Synthetic transient ischemia injury vector ST segment elevation depression 12 lead recovery J reference CSV measure st', "Measure ST"],

 ['Module 08   Electrode placement and the 12-lead ECG','electrodes.html','Module 08 8 move electrodes 3569 electrode placement Reposition keyboard preview skin node cardiac heart thorax KCL LL node 4466 Wilson 12 leads local experiment simulation calculation', "Move electrodes"],
 ['Heart and thorax','signals.html#thorax','Module 08 ECG leads and electrode potentials 8 twelve leads 12 derivations lead II at 202 203 ms Left lateral chest precordial Figure 1 KCL 01 Einthoven voltage 08 torso thorax electrodes Wilson terminal QRS I II III aVR aVL aVF V1 V2 V3 V4 V5 V6 ECG EKG'],
 ['Lead II at 202 and 203 ms','education.html#orientation','Module 08 Lead II at 202 ms Left lateral lead III exercise KCL 01'],
 ['Module 12   Path length and speed','track-a.html','Module 12 Track A Two paths one travel time timing conduction velocity anatomy uncertainty identifiability tolerance model comparison guided practice free exploration worksheet instructor guide'],
 ['Classroom activities and worksheets','education.html#activities','Exercise activity student teacher worksheet answer solutions Teachers students worksheet handout printed activities practice answer keys instructor guides education'],
 ['Research objectives','research-objectives.html','Open clinical research questions collaboration studies methods'],
 ['Study protocols','research.html#projects','P1 P2 P3 protocols Research proposals three pilot studies priorities methods'],
 ["Privacy and local data", "privacy.html", "privacy policy browser storage cookies site data privacidad"],
 ["Terms of use", "terms.html", "legal notice terms conditions permissions reuse copyright condiciones de uso"],
 ["View the 3D mesh", "signals.html#model10?lead=V6&ms=229", "V6 229 ms heart model"],
 ['Licenses and disclosures','licenses.html#uses','license terms conditions copyright reuse rights Permissions copyright reuse fair use commercial noncommercial images figures software license'],
 ['Contact and permissions','index.html#contact','Contact permissions rights email reuse Contact Alejandro Bermejo author write request license permission private use email bermejo@mule-m.org course teaching research collaboration issue problem report contact address'],
 ['Cardiac mesh and ECG','signals.html#model10','Module 10 simulation ECG animation Rotate mesh KCL ECG playback rhythm 10 electrode V6'],
 ['Cardiac electrophysiology experiments','laboratory.html','Module 01 1 05 5 idealized torso cell guide simulation modules models profiles heart thorax directory laboratory'],
 ['Lead II and rounding','lesson.html','Figure 1B Module 08 8 Einthoven sum leads I III limb precision decimals practice'],
 ['Electrode position','compare.html','Figure 1C Module 08 8 LL location move electrode limb torso chest practice'],
 ['Activation and the surface ECG','compare.html?case=protocol','Figure 1D Module 08 8 09 9 10 Cell potential depolarization conduction 08 09 10 comparison'],
 ['ST displacement and reference','compare.html?case=st','Figure 2 The ST segment and its reference ST elevation ST segment exercise study reference ischemia injury baseline fraction'],
 ['Mesh resolution and ventricular gradient','compare.html?case=mesh','Figure 3 Resolution and the ventricular gradient O’Hara Rudy ORd regional APD90 integral bipolar change practice mesh'],
 ['Regional action potential duration','compare.html?case=apd','Figure 4 APD APD90 bipolar integral Gx repolarization spheres practice'],
 ['J marker placement at 100 Hz','compare.html?case=brugada&mode=guided','Figure 5 Placement of the J marker Brugada V1 V2 segment measurement markers practice J point'],
 ['Ventricular tachycardia intervals','compare.html?case=vt','Figure 6 VT tachycardia episode R-R wide QRS markers cycle practice'],
 ['Lead weighting and model selection','experiment.html','Figure 7 Module 12 optimization model comparison twelve leads root mean square error KCL Gerach PTB-XL compare models ranking error RMSE pooled w weight practice', "Compare models"],
 ['30-minute class on lead weights','education.html#class','Module 12 lead weighting model selection class plan Class instructor lesson students worksheet teacher handout teach weights RMSE'],
 ['Membrane voltage and propagation','education.html#beat','Module 09 9 lead II Potential cell transmembrane activation 319 ms Beeler Reuter'],
 ['Problem 47. Ventricular gradient and APD90','education.html#problem-47','O’Hara Rudy ORd 44 beat pacing minus X Rest 50 mV activation marker I B chapter 22 workbook'],
 ['Textbook, workbook and appendix','education.html#books','Manual worked problems reading exercises books chapters PDF textbook anexo'],
 ['Ventricular electrophysiology, chapters 25 and 26','education.html#pilots','Exercises problems 55 56 57 58 59 60 pilots Brugada ventricular tachycardia VT appendix handouts'],
 ['Research experiments','research.html','Open questions model limits data research'],
 ['Forward problem of electrocardiography','research-objectives.html#forward','Research computational ECG direct source conductivity anatomy'],
 ['Inverse problem of electrocardiography','research-objectives.html#inverse','Research ECG imaging ECGI recovery bounds identifiability'],
 ['Acute myocardial ischemia','research-objectives.html#ischemia','Research ischemia coronary artery ST segment'],
 ['Wide QRS complex tachycardia','research-objectives.html#wide-qrs','Differential diagnosis wide complex ventricular tachycardia SVT VT research'],
 ['Left bundle branch block','research-objectives.html#lbbb','LBBB CRT cardiac resynchronization therapy research'],
 ['Cardiac pacing and conduction system capture','research-objectives.html#pacing','Pacemaker conduction system CSP research'],
 ['Arrhythmia detection in defibrillators','research-objectives.html#icd','ICD implantable cardioverter defibrillator device sensing arrhythmia research'],
 ['Alignment and the J point at 1,000 Hz','research-objectives.html#alignment','Brugada objective 08 synthetic timing interpolation Y marker ΔY classification'],
 ['Reproducibility of the Brugada pattern','research-objectives.html#brugada','Research J point ECG'],
 ['Ventricular scar and electrical substrate','research-objectives.html#scar','Research scar MRI mapping fibrosis'],
 ['Activation patterns in atrial fibrillation','research-objectives.html#af','AF AFib research atrial mapping'],
 ['Repolarization and ion channels','research-objectives.html#repolarization','Research currents ion APD action potential duration'],
 ['Reproduce the model comparison','reproducibility.html','Module 12 model weighting RMSE protocol Reproducibility tables data formula tolerance metric root mean square errors'],
 ['Reconstruct all 12 leads','reproducibility.html#thorax','Module 08 8 voltage lead calculation Einthoven Wilson electrode reference central terminal reproduction'],
 ["ECG module guides","laboratory.html#module-guides","guides guide index manual modules laboratorio guías preguntas prácticas"],
  ["Module 01 guide · Cardiac cell","https://ajbermejov.github.io/MULE-M/modules/01/","Guide module 01 1 guía módulo 01 1 cell membrane APD90 célula potencial de acción"],
  ["Module 02 guide · Tissue propagation","https://ajbermejov.github.io/MULE-M/modules/02/","Guide module 02 2 guía módulo 02 2 propagation barrier probe tissue tejido propagación barrera"],
  ["Module 03 guide · Extracellular potential","https://ajbermejov.github.io/MULE-M/modules/03/","Guide module 03 3 guía módulo 03 3 bidomain tissue extracellular field bidominio extracelular"],
  ["Module 04 guide · Torso potentials","https://ajbermejov.github.io/MULE-M/modules/04/","Guide module 04 4 guía módulo 04 4 torso conductivity dipole lungs torso pulmones conductividad"],
  ["Module 05 guide · The twelve leads","https://ajbermejov.github.io/MULE-M/modules/05/","Guide module 05 5 guía módulo 05 5 twelve leads limb electrodes Einthoven ECG derivaciones electrodos"],
  ["Module 06 guide · Integrated ECG simulation","https://ajbermejov.github.io/MULE-M/modules/06/","Guide module 06 6 guía módulo 06 6 integrated cell tissue torso integration plane wave integración ECG"],
  ["Module 07 guide · Three-dimensional heart","https://ajbermejov.github.io/MULE-M/modules/07/","Guide module 07 7 guía módulo 07 7 3D heart propagation branch activation ventricle corazón activación rama"],
  ["Module 08 guide · Heart and thorax","https://ajbermejov.github.io/MULE-M/modules/08/","Guide module 08 8 guía módulo 08 8 thorax torso lead II electrodes KCL 202 ms heart tórax corazón derivación"],
  ["Module 09 guide · Multiscale integration","https://ajbermejov.github.io/MULE-M/modules/09/","Guide module 09 9 guía módulo 09 9 multiscale cell waveform tissue propagation timing multiescala tiempo"],
  ["Module 10 guide · Dynamic 3D bidomain","https://ajbermejov.github.io/MULE-M/modules/10/","Guide module 10 10 guía módulo 10 10 3D bidomain convergence mesh refinement bidominio convergencia malla"],
  ["Module 11 guide · ECG comparison","https://ajbermejov.github.io/MULE-M/modules/11/","Guide module 11 11 guía módulo 11 11 measured comparison PTB XL RMSE correlation medición correlación"],
  ["Module 12 guide · Optimization","https://ajbermejov.github.io/MULE-M/modules/12/","Guide module 12 12 guía módulo 12 12 optimization lead weighting ranking RMSE sensitivity PTB optimización pesos ajuste"],
  ["Module 13 guide · Electrical personalization","https://ajbermejov.github.io/MULE-M/modules/13/","Guide module 13 13 guía módulo 13 13 personalization electrical fit individual temporal split personalización ajuste"],
  ["Module 14 guide · Anatomy from synthetic CT and MRI","https://ajbermejov.github.io/MULE-M/modules/14/","Guide module 14 14 guía módulo 14 14 MRI and CT anatomy synthetic MRI CT contours imágenes anatomía TAC resonancia"],
  ["Module 15 guide · Individual assessment","https://ajbermejov.github.io/MULE-M/modules/15/","Guide module 15 15 guía módulo 15 15 assessment validation adapted generic anatomy holdout prueba evaluación geometría"],
  ["Module 16 guide · 3D fitting","https://ajbermejov.github.io/MULE-M/modules/16/","Guide module 16 16 guía módulo 16 16 3D fitting optimization search regularization weights images ajuste optimización"],
  ["Module 17 guide · Paired comparison of ECG predictions","https://ajbermejov.github.io/MULE-M/modules/17/","Guide module 17 17 guía módulo 17 17 paired ECGs paired ECG signal agreement median comparación emparejada señal"],
  ["Module 18 guide · Simulated centers","https://ajbermejov.github.io/MULE-M/modules/18/","Guide module 18 18 guía módulo 18 18 multicenter centers weights study sites centros multicéntrico ponderación"],
  ["Module 19 guide · Simulated registry","https://ajbermejov.github.io/MULE-M/modules/19/","Guide module 19 19 guía módulo 19 19 registry prospective cutoff coverage follow up registro prospectivo seguimiento"],
  ["Module 20 guide · Simulated countries","https://ajbermejov.github.io/MULE-M/modules/20/","Guide module 20 20 guía módulo 20 20 countries international study weighting sites países internacional estudios"],
 ["Laboratory software 1.21.6", "https://ajbermejov.github.io/MULE-M/software.html", "MULE-M citation cite software BibTeX RIS CFF reference laboratory release citar programa laboratorio"],
  ["Computational Electrocardiography", "https://ajbermejov.github.io/MULE-M/manual/en/textbook.html", "book 1.9.2 textbook abstract Biophysical Foundations and Numerical Methods DOI 10.5281/zenodo.25729586 citing citation BibTeX RIS citar resumen libro manual Alejandro Jesús Bermejo Valdés"],
  ["STAFF III references, Pettersson et al. (2000)", "publications.html#staff-iii", "PubMed PMID 10650310 DOI 10.1067/mhj.2000.101782 high-frequency QRS American Heart Journal abstract citation referencias resumen"],
  ["Cite the scientific website 1.14.6", "publications.html#citation-website", "MULE-M website citation reference BibTeX RIS CFF mule-m-science citar web sitio"],
  ["Cite archived software 1.9.2", "publications.html#citation-archive", "MULE-M laboratory software citation citar reference DOI 10.5281/zenodo.25729477 BibTeX RIS cita archivo programa laboratorio"],
  ["Textbook citation files", "publications.html#citation-textbook", "book 1.9.2 manual libro citar BibTeX RIS citation"],
  ["Laboratory citation files", "publications.html#citation-software", "software 1.21.6 citar programa laboratorio BibTeX RIS citation"],
  ['Publications, data, and citations','publications.html','Cite MULE-M manuscript publications bibliography literature references textbook software'],
 ['Independent verification','contribute.html#replication','Replication reuse contribution calculation model evaluation'],
 ['Propose a study','contribute.html#study','Contribution collaboration research team hypothesis method authorship'],
 ['Forum and project notes','forum.html#answers','Questions answers help common FAQ support search'],
 ['Discussion drafts','forum.html#post','GitHub discussions ideas problem issue Forum ideas suggestions improvement post github collaboration comment proposal'],
 ['Datasets, models, and credits','licenses.html#data','Source third party licensing PTB-XL KCL Glasgow BodyParts3D Gerach STAFF III HUCA Leipzig data rights attribution'],
 ['Software and fonts','licenses.html#software','Copyright dependencies license font typefaces'],
 ['Privacy and clinical limits','licenses.html#disclosures','Disclosures privacy clinical limits Disclosure privacy disclaimer health data clinical use limitations'],
 ['About MULE-M','about.html','Author Alejandro Bermejo Valdes name project scope licenses'],
 ['Discussion topics','discussions/index.html','Forum GitHub directory bookmarks Q&A Science Ideas Modules Collaborations Announcements'],
 ['MULE-M 1.21.6 and downloads','updates.html#lab-1-21-6','Laboratory release v1.21.6 ZIP checksum SHA-256 SHA256'],
 ['MULE-M 1.21.5 archive','updates.html#lab-1-21-5','Laboratory release v1.21.5 downloads ZIP checksum SHA-256 SHA256'],
 ['MULE-M 1.21.4 archive','updates.html#lab-1-21-4','Laboratory release v1.21.4 downloads ZIP checksum SHA-256 SHA256'],
 ['MULE-M 1.21.3 archive','updates.html#lab-1-21-3','Laboratory release v1.21.3 downloads ZIP checksum SHA-256 SHA256'],
 ['MULE-M 1.21.2 archive','updates.html#lab-1-21-2','Laboratory release v1.21.2 downloads ZIP checksum SHA-256 SHA256'],
 ['MULE-M 1.21.1 archive','updates.html#lab-1-21-1','Laboratory release v1.21.1 downloads ZIP checksum SHA-256 SHA256'],
 ['MULE-M 1.21.0 archive','updates.html#lab-1-21-0','Laboratory release v1.21.0 downloads ZIP checksum SHA-256 SHA256'],
 ['MULE-M 1.20.0 archive','updates.html#lab-1-20-0','Laboratory release v1.20.0 downloads ZIP checksum SHA-256 SHA256'],
 ['MULE-M 1.19.0 archive','updates.html#lab-1-19-0','Laboratory release v1.19.0 downloads ZIP checksum SHA-256 SHA256'],
 ['MULE-M 1.18.1 archive','updates.html#lab-1-18-1','Laboratory release v1.18.1 downloads ZIP checksum SHA-256'],
 ['MULE-M 1.18.0 archive','updates.html#lab-1-18-0','Laboratory release v1.18.0 downloads ZIP checksum SHA-256'],
 ['MULE-M 1.17.1 archive','updates.html#lab-1-17-1','Laboratory release v1.17.1 downloads ZIP checksum SHA-256'],
 ['MULE-M 1.17.0 archive','updates.html#lab-1-17-0','Laboratory release v1.17.0 downloads ZIP checksum SHA-256'],
 ['MULE-M 1.16.0 archive','updates.html#lab-1-16-0','Laboratory release v1.16.0 downloads ZIP checksum SHA-256'],
 ['MULE-M 1.15.0 archive','updates.html#lab-1-15-0','Laboratory release v1.15.0 downloads ZIP checksum SHA-256'],
 ['MULE-M 1.14.1 archive','updates.html#lab-1-14-1','Laboratory release v1.14.1 downloads ZIP checksum SHA-256'],
 ['MULE-M 1.14.0 archive','updates.html#lab-1-14-0','Laboratory release v1.14.0 downloads ZIP checksum SHA-256'],
 ['Scientific website 1.14.6','updates.html#website-1-14-6','Website release v1.14.6 notes downloads ZIP checksum SHA-256'],
 ['Scientific website 1.14.5 archive','updates.html#website-1-14-5','Website release v1.14.5 downloads ZIP checksum SHA-256'],
 ['Scientific website 1.14.4 archive','updates.html#website-1-14-4','Website release v1.14.4 downloads ZIP checksum SHA-256'],
 ['Scientific website 1.14.3 archive','updates.html#website-1-14-3','Website release v1.14.3 downloads ZIP checksum SHA-256'],
 ['Scientific website 1.14.2 archive','updates.html#website-1-14-2','Website release v1.14.2 downloads ZIP checksum SHA-256'],
 ['Scientific website 1.14.1 archive','updates.html#website-1-14-1','Website release v1.14.1 downloads ZIP checksum SHA-256'],
 ['Scientific website 1.14.0 archive','updates.html#website-1-14-0','Website release v1.14.0 downloads ZIP checksum SHA-256'],
 ['Scientific website 1.13.1 archive','updates.html#website-1-13-1','Website release v1.13.1 downloads ZIP checksum SHA-256'],
 ['Scientific website 1.13.0 archive','updates.html#website-1-13-0','Website release v1.13.0 downloads ZIP checksum SHA-256'],
 ['Scientific website 1.12.1 archive','updates.html#website-1-12-1','Website release v1.12.1 downloads ZIP checksum SHA-256'],
 ['Scientific website 1.12.0 archive','updates.html#website-1-12-0','Website release v1.12.0 downloads ZIP checksum SHA-256'],
 ['Scientific website 1.11.0 archive','updates.html#website-1-11-0','Website release v1.11.0 downloads ZIP checksum SHA-256'],
 ['Scientific website 1.10.0 archive','updates.html#website-1-10-0','Website release v1.10.0 downloads ZIP checksum SHA-256'],
 ['Scientific website 1.9.2 archive','updates.html#website-1-9-2','Website release v1.9.2 downloads ZIP checksum SHA-256'],
 ['Scientific website 1.9.1 archive','updates.html#website-1-9-1','Website release v1.9.1 downloads ZIP checksum SHA-256'],
 ['Release history','updates.html','Versions updates changelog GitHub changes new features sessions JSON download ZIP offline checksum SHA-256 1.21.6 1.21.5 1.21.4 1.21.3 1.21.2 1.21.1 1.21.0 1.20.0 1.19.0 1.18.1 1.18.0 1.17.1 1.17.0 1.16.0 1.15.0 1.14.1 1.14.0 1.13.0 1.12.2 1.12.1 1.12.0 1.11.0 1.10.0 1.9.1 1.9.0 1.8.2 1.8.1 1.8.0 1.0.0 1.2.0 1.2.1 1.14.6 1.14.5 1.14.4 1.14.3 1.14.2 1.14.1 1.14.0 1.13.1 1.13.0 1.12.1 1.12.0 1.11.0 1.10.0 1.9.2 1.9.1 1.9.0 1.8.0 1.7.2 1.7.1 1.7.0 1.6.0 1.5.0 1.4.2 1.4.1 1.4.0 1.3.1 1.3.0 1.1.0 scientific website history release laboratory'],
["Module 01   Action potential in an isolated cardiac cell", "cell.html", "Module 01 Cardiac cell Beeler Reuter Mitchell Schaeffer second pulse CSV stimulus APD90 simulation simulate a cell", "Simulate a cell"],
["Module 01   Cell profiles and 12-lead ECG", "cell.html#profiles", "Module 01 Cardiac cell T wave ventricular profiles O Hara Rudy cursor JSON CSV projection calculation compare t waves", "Compare T waves"],
["Chapter 20   Cellular action potentials and the T wave", "education.html#cell-profiles", "cardiac cell from a to the Cell profiles 12 lead ECG manual chapter 20 textbook T wave teaching"], ["Module 02   Tissue propagation (full laboratory)", "https://ajbermejov.github.io/MULE-M/laboratorio.html?lang=en#tejido", "Module 02 Tissue propagation"], ["Module 03   Bidomain (full laboratory)", "https://ajbermejov.github.io/MULE-M/laboratorio.html?lang=en#bidominio", "Module 03 Bidomain"], ["Module 04   Torso potentials (full laboratory)", "https://ajbermejov.github.io/MULE-M/laboratorio.html?lang=en#torso", "Module 04 Torso potentials"], ["Module 05   Twelve leads (full laboratory)", "https://ajbermejov.github.io/MULE-M/laboratorio.html?lang=en#ecg", "Module 05 Twelve leads"], ["Module 06   Integrated ECG (full laboratory)", "https://ajbermejov.github.io/MULE-M/laboratorio.html?lang=en#integracion", "Module 06 Integrated ECG"], ["Module 07   3D heart (full laboratory)", "https://ajbermejov.github.io/MULE-M/laboratorio.html?lang=en#corazon", "Module 07 3D heart"], ["Module 09   Multiscale integration (full laboratory)", "https://ajbermejov.github.io/MULE-M/laboratorio.html?lang=en#multiescala", "Module 09 Multiscale integration"], ["Module 10   3D bidomain", "signals.html#model10", "Module 10 3D bidomain"], ["Module 11   Measured ECG (full laboratory)", "https://ajbermejov.github.io/MULE-M/laboratorio.html?lang=en#validacion", "Module 11 Measured ECG"], ["Module 12   Optimization (full laboratory)", "https://ajbermejov.github.io/MULE-M/laboratorio.html?lang=en#optimizacion", "Module 12 Optimization"], ["Module 13   Personalization (full laboratory)", "https://ajbermejov.github.io/MULE-M/laboratorio.html?lang=en#personalizacion", "Module 13 Personalization"], ["Module 14   Image-based anatomy (full laboratory)", "https://ajbermejov.github.io/MULE-M/laboratorio.html?lang=en#imagenes", "Module 14 imaging anatomy"], ["Module 15   Individual assessment (full laboratory)", "https://ajbermejov.github.io/MULE-M/laboratorio.html?lang=en#validacion3d", "Module 15 Individual assessment"], ["Module 16   3D fitting (full laboratory)", "https://ajbermejov.github.io/MULE-M/laboratorio.html?lang=en#optimizacion3d", "Module 16 3D fitting"], ["Module 17   Paired prediction errors (full laboratory)", "https://ajbermejov.github.io/MULE-M/laboratorio.html?lang=en#clinica", "Module 17 paired ECGs"], ["Module 18   Simulated centers (full laboratory)", "https://ajbermejov.github.io/MULE-M/laboratorio.html?lang=en#multicentrica", "Module 18 Simulated centers"], ["Module 19   Simulated registry (full laboratory)", "https://ajbermejov.github.io/MULE-M/laboratorio.html?lang=en#prospectiva", "Module 19 Simulated registry"], ["Module 20   Simulated countries (full laboratory)", "https://ajbermejov.github.io/MULE-M/laboratorio.html?lang=en#internacional", "Module 20 Simulated countries"], ["Move an electrode in the full laboratory", "https://ajbermejov.github.io/MULE-M/laboratorio.html?lang=en#torax", "move an electrode change position lead thorax adjust"], ["Rotate the torso and measure a lead", "signals.html#thorax", "rotation heart view simulation zoom play cursor presentation"]
]
function searchKeys(field,list,suggestions=false){
 function navigate(e){
  if(e.isComposing||e.altKey||e.shiftKey||e.metaKey||e.ctrlKey)return;
  if(e.key==='Enter'&&e.target===field&&field.value.trim()){
   const first=list.querySelector('a');
   if(first){e.preventDefault();first.click()}
   return
  }
  if(e.key!=='ArrowDown'&&e.key!=='ArrowUp')return;
  const links=Array.from(list.querySelectorAll('a'));
  if(!links.length||(!suggestions&&!field.value.trim()))return;
  const index=links.indexOf(e.target);
  if(e.target!==field&&index<0)return;
  e.preventDefault();
  const next=index+(e.key==='ArrowDown'?1:-1);
  (next===-2?links.at(-1):links[next]||field).focus()
 }
 field.addEventListener('keydown',navigate);
 list.addEventListener('keydown',navigate);
}
for(const row of catalog){
 if(row[1].endsWith('laboratorio.html?lang=en#ecg'))row[2]+=' precordial leads V1 V2 V3 V4 V5 V6 derivaciones precordiales';
 if(row[1].endsWith('research.html#v3'))row[2]+=' T wave T waves';
}
function referenceQuery(text){
 const raw=text.trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[–—‐‑−]/g,'-')
  .replace(/\b(J|T|ST)\s*-\s*(point|waves?|segment)\b/gi,'$1 $2')
  .replace(/\b(V[1-6])\s*-\s*(V[1-6])\b/gi,'$1 $2')
  .replace(/[.,;:!?]+$/,'').trim();
 const book=raw.match(/^computational[- ]electrocardiography[- ]v?(\d+\.\d+\.\d+)\.(bib|ris)$/i);
 if(book)return 'book '+book[1]+' '+(book[2].toLowerCase()==='bib'?'BibTeX':'RIS');
 const name=raw.match(/^mule-m(-science)?-v?(\d+\.\d+\.\d+)\.(zip|bib|ris|cff)(?:\.sha256)?$/i);
 if(name)return (name[1]?'website ':'laboratory ')+name[2]+' '+(/^bib$/i.test(name[3])?'BibTeX':name[3]);
 if(/^mule-m-github-pages\.zip(?:\.sha256)?$/i.test(raw))return 'laboratory 1.21.6 ZIP';
 if(/^citation\.cff$/i.test(raw))return 'CFF';
 if(/^(?:version|mule-m)\s+1\.8\.0\s+archive$/i.test(raw))return 'laboratory 1.8.0 archive';
 const guide=raw.match(/^(?:(?:module|modulo)\s+)?(?:guide|guia)\s*(?:(?:module|modulo)\s*)?#?\s*(0?[1-9]|1\d|20)$/i);
 if(guide)return 'guide '+guide[1].padStart(2,'0');
 const module=raw.match(/^(?:modules?|modulos?)\s*#?\s*(0?[1-9]|1\d|20)$/i);
 if(module)return 'module '+module[1].padStart(2,'0');
 return raw
  .replace(/^#\s*(0?[1-9]|1\d|20)$/,'$1')
  .replace(/\b(?:https?:\/\/)?(?:www\.)?pubmed\.ncbi\.nlm\.nih\.gov\/(\d+)\/?(?:[?#]\S*)?/gi,'PMID $1')
  .replace(/\b(?:https?:\/\/)?(?:dx\.)?doi\.org\/(10\.\d{4,9}\/[^\s?#]+)(?:[?#]\S*)?/gi,'$1')
  .replace(/\b(pmid|doi)\s*:\s*(?=\d)/gi,'$1 ')
  .replace(/\bstaff[\s_-]*(?:iii|3)\b/gi,'STAFF III')
  .replace(/\bv(?=\d+\.\d+\.\d+\b)/gi,'')
  .replace(/\b(?:version|release)\s+(?=\d+\.\d+\.\d+\b)/gi,'')
  .replace(/\bMULE-M[- ](?:scientific )?(?:science|website|web)\s+(?=\d+\.\d+\.\d+\b)/gi,'website ')
  .replace(/\bMULE-M\s+(?=1\.9\.2\b)/gi,'laboratory ')
  .replace(/\bMULE-M\s+(?=\d+\.\d+\.\d+\b)/gi,'')
  .replace(/\b(?:computational[- ]electrocardiography|textbook|libro)\s+(?=\d+\.\d+\.\d+\b)/gi,'book ')
  .replace(/\b(?:lab|laboratorio)\s+(?=\d+\.\d+\.\d+\b)/gi,'laboratory ')
  .replace(/\b(?:web|sitio)\s+(?=\d+\.\d+\.\d+\b)/gi,'website ')
  .replace(/(?:\barchive\s+)?\(\s*zip\s*\)/gi,' ZIP')
  .replace(/\bMULE-M-GitHub-Pages\.zip(?:\.sha256)?\b/gi,'laboratory ZIP')
  .replace(/\bbib\b/gi,'BibTeX')
  .trim();
}
function referencePriority(text,url){
 if(/^(?:(?:lead|derivacion|precordial)\s*)?v[1-6]$/i.test(text)&&url.endsWith('laboratorio.html?lang=en#ecg'))return -8;
 if(/^st(?: segment| elevation| depression)?$/i.test(text)&&/(?:^|\/)st\.html$/.test(url))return -8;
 if(/^t waves?$/i.test(text)&&url.endsWith('research.html#v3'))return -8;
 if(/^j point$/i.test(text)&&url.endsWith('#alignment'))return -8;
 if(/\b1\.9\.2\b/.test(text)){
  if(url.endsWith('#citation-archive')&&/\b(?:software|laboratory|ris|bibtex|citation)\b/i.test(text))return -8;
  if(url.endsWith('#citation-textbook')&&/\bbook\b/i.test(text)&&/\b(?:ris|bibtex|citation|citar)\b/i.test(text))return -8;
 }
 if(/^(?:zip|downloads?)$/i.test(text)){
  if(url.endsWith('#lab-1-21-6'))return -2;
  if(url.endsWith('#website-1-14-6'))return -1;
 }
 if(/(?:\d+\.){2}\d+/.test(text)){
  if(url.includes('#archive-')||url.includes('updates.html#lab-'))return -6;
  if(url.includes('updates.html#website-'))return -5;
  if(url.endsWith('updates.html'))return 1;
 }
 if(/^staff(?: iii)?$/i.test(text)){
  if(url.endsWith('/staff/'))return -2;
  if(url.endsWith('#staff-iii'))return -1;
 }
 if(/\b(?:ris|bibtex|cff)\b/i.test(text)){
  if(url.endsWith('#citation-software'))return -4;
  if(url.endsWith('#citation-website'))return -3;
  if(url.endsWith('#citation-textbook'))return -2;
  if(url.endsWith('/software.html'))return -1;
 }
 return 0;
}
const olderPackages=new Set();
function addPackage(v,url,site=false){
 olderPackages.add(url);
 const name=site?'Scientific website':'MULE-M';
 const tags=(site?'website':'laboratory')+' release'+(site||v!=='1.8.0'?' downloads ZIP checksum SHA-256':'');
 catalog.push([name+' '+v+' archive',url,tags]);
}
for(const v of ['1.13.0','1.12.2','1.11.1','1.9.1','1.9.0','1.8.2','1.8.1']){
 addPackage(v,'updates.html#lab-'+v.replace(/\./g,'-'));
}
for(const v of ['1.9.0','1.8.0']){
 addPackage(v,'updates.html#website-'+v.replace(/\./g,'-'),true);
}
for(const v of ['1.8.0','1.7.0','1.6.0','1.5.2','1.5.1','1.5.0','1.4.2','1.4.1','1.4.0','1.3.5','1.3.4','1.3.3','1.3.2','1.3.1','1.3.0','1.2.3','1.2.2','1.2.1','1.2.0']){
 addPackage(v,'https://ajbermejov.github.io/MULE-M/index.html?view=overview#archive-'+v.replace(/\./g,'-'));
}
catalog.push(['Local STAFF III viewer','https://ajbermejov.github.io/MULE-M/staff/','STAFF III visor experiment recordings']);
for(const [edition,title,keywords,versions] of [["lab", "Laboratory", "MULE-M software programa laboratorio", ["1.21.5", "1.21.4", "1.21.3", "1.21.2", "1.21.1", "1.21.0", "1.20.0", "1.19.0", "1.18.1", "1.18.0", "1.17.1", "1.17.0", "1.16.0", "1.15.0", "1.14.1"]], ["website", "Scientific website", "mule-m-science web sitio", ["1.14.5", "1.14.4", "1.14.3", "1.14.2", "1.14.1", "1.14.0", "1.13.1", "1.13.0", "1.12.1", "1.12.0", "1.11.0", "1.10.0", "1.9.2"]]]){
 for(const v of versions){
  const anchor='cite-'+edition+'-'+v.replace(/\./g,'-');
  catalog.push([title+' '+v+' citation files (BibTeX, RIS)','publications.html#'+anchor,keywords+' cite citar reference archive archivo']);
 }
}
const button=get('openFinder'),box=get('finder'),input=get('find'),list=get('findList')
if(!button)return
button.hidden=false
const fold=s=>s.toLowerCase().replace(/β/g,' beta ').replace(/λ/g,' lambda ').replace(/\bmodules\b/g,'module').normalize('NFD').replace(/[\u0300-\u036f]/g,'')
 .replace(/\b([1-9]\d{0,2})[,. \u00a0\u2009\u202f](\d{3})(?=[\s\u2010\u2011-]*hz\b|\s*$)/g,'$1$2')
 .replace(/(\d)hz\b/g,'$1 hz')
 .replace(/[^a-z0-9]+/g,' ').trim()
 .replace(/\bmodule ?([1-9])\b/g,'module 0$1')
function update(){
 const text=referenceQuery(input.value),term=fold(text),tokens=term.split(' ').filter(Boolean)
 const version=text.match(/\bv?(\d+\.\d+\.\d+)\b/i)?.[1]
 const guideTokens=tokens.filter(t=>t!=='module'&&t!=='modulo');
 const guideNo=guideTokens.length===2&&guideTokens.some(t=>t==='guide'||t==='guia')&&guideTokens.find(t=>/^(?:0?[1-9]|1\d|20)$/.test(t));
 const guidePath=guideNo&&'/modules/'+guideNo.padStart(2,'0')+'/';
 let found=catalog.filter(([label,url,tags])=>{
 if(!version&&(olderPackages.has(url)||url.includes('publications.html#cite-')))return false;
 if(guidePath)return url.endsWith(guidePath);
 if(version && ![...(label+' '+tags).matchAll(/\bv?(\d+\.\d+\.\d+)\b/gi)].some(m=>m[1]===version))return false
 if(!version&&tokens.some(t=>/^v[1-6]$/.test(t))&&/\bv?\d+\.\d+\.\d+\b/i.test(label+' '+tags))return false
 const index=fold(label+' '+tags).split(' ')
 return tokens.every(token=>index.some(k=>k===token||(token.length>2&&!/^\d+$/.test(token)&&k.startsWith(token))))
 })
 const query=term.match(/^(?:modules? ?)?(0?[1-9]|1\d|20)$/)
 if(query){
 const number=Number(query[1])
 const isMatch=item=>new RegExp('\\bmodules? (?:0?\\d+ )*0?'+number+'\\b').test(fold(item[2]))
 const directory=catalog.find(item=>item[1]==='laboratory.html')
 const matching=catalog.filter(item=>item!==directory&&isMatch(item))
 found=matching
 const first={8:'signals.html#thorax',9:'education.html#beat',10:'signals.html#model10'}[number]
 const priority=([label,url,tags])=>url.includes('laboratorio.html?lang=en#')&&label.startsWith(String(number).padStart(2,'0')+' ')?-1:url===first?0:tags.startsWith('Module '+String(number).padStart(2,'0')+' ')?1:2
 found.sort((a,b)=>priority(a)-priority(b))
 found.push(directory)
 }else if(term)found.sort((a,b)=>Number(fold(b[0]).includes(term))-Number(fold(a[0]).includes(term)))
 else found=found.slice(0,6)
 if(version){
  const priority=([, url]) => /updates\.html#(?:lab|website)-/.test(url) ? 0 : 1
  found.sort((a,b)=>priority(a)-priority(b))
 }
 const exact=term?found.findIndex(item=>item[3]&&fold(item[3])===term):-1
 if(exact>0)found.unshift(...found.splice(exact,1))
 found.sort((a,b)=>referencePriority(text,a[1])-referencePriority(text,b[1]))
 const seen=new Set()
 found=found.filter(([,url])=>{
  if(seen.has(url))return false
  seen.add(url)
  return true
 })
 list.replaceChildren()
 for(const [label,url] of found){
 let a=document.createElement('a'),li=document.createElement('li')
 const caption=/\bv[1-6]\b/i.test(text)&&url.endsWith('laboratorio.html?lang=en#ecg')?'Precordial leads V1–V6 (module 05)':label
 a.href=url;a.textContent=caption;if(url.startsWith('https:')){a.rel='noopener noreferrer';a.target='_blank';a.title='Opens in a new tab';a.setAttribute('aria-label',caption+', opens in a new tab')}
 a.addEventListener('click',e=>{
 if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
 let u=new URL(url,location.href)
 close(false)
 if(u.pathname!==location.pathname||u.search!==location.search||!u.hash)return
 let dest=get(u.hash.slice(1));if(!dest)return
 requestAnimationFrame(()=>{anchorTo();dest.tabIndex=-1;dest.focus({preventScroll:true});dest.scrollIntoView()})
 })
 li.append(a);list.append(li)
 }
 get('findStatus').textContent=!term?'Suggested pages':!found.length?'No results. Try a lead name, a clinical term, or a module number.':found.length+(found.length===1?' result':' results')
}
function close(refocus=true){
 box.hidden=true;button.setAttribute('aria-expanded','false')
 input.value='';list.replaceChildren()
 if(refocus)(button.offsetWidth?button:document.querySelector('.mxAsk')||button).focus()
}
button.onclick=()=>{
 if(!box.hidden){close();return}
 box.hidden=false;button.setAttribute('aria-expanded','true');update();input.focus()
}
get('closeFind').onclick=()=>close()
input.oninput=update
searchKeys(input,list,true)
box.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();close()}})
window.addEventListener('pagehide',()=>close(false))
})()
