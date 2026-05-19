import { useState, useMemo, useRef, useCallback } from "react";
import { AudioWaveform, HelpCircle, Settings, Leaf, Music, Activity, Flame, Film, Drum, Trees, Sparkles, Moon, Grid3X3, Atom, Repeat, Layers, Waves, Mic, Headphones, Zap, Circle, Wind, CircleDot, Shuffle, Undo2, Redo2 } from "lucide-react";

//  Instrument Database 

const INSTRUMENTS = [
  {id:"piano",dk:"Piano",en:"piano",cat:"Vestlige",char:"warm resonant hammered strings, sustain pedal bloom",good:"solo piano, intimate recording, natural room reverb",errors:"Suno tilføjer ofte fuldt orkester",neg:"no drums, no bass guitar, no synth, no full band"},
  {id:"felt_piano",dk:"Felt piano",en:"felt piano, muffled piano",cat:"Vestlige",char:"soft muted attack, warm intimate tone, lo-fi texture",good:"felt piano only, close mic, sparse quiet notes",errors:"Suno bruger normal klaver i stedet",neg:"no bright piano, no reverb, no drums, no bass"},
  {id:"acoustic_guitar",dk:"Akustisk guitar",en:"acoustic guitar, fingerpicked acoustic guitar",cat:"Vestlige",char:"warm wooden body, fingerpicked, natural string resonance",good:"fingerpicked acoustic guitar, open tuning, natural reverb",styles:["gentle fingerpicking","strummed open chords","percussive body tapping","Travis picking pattern","single-note melodic line"],errors:"Suno tilføjer tit bas og trommer",neg:"no electric guitar, no drums, no bass, no full band"},
  {id:"electric_guitar",dk:"El-guitar",en:"electric guitar, clean electric guitar",cat:"Vestlige",char:"clean or lightly overdriven electric tone, sustain, expressive bends",good:"clean electric guitar, sparse single-note melody, light reverb, no full band",styles:["clean fingerpicked single notes","lightly overdriven rhythm","sustained lead note","ambient reverb swell","chord stab with space"],errors:"Suno tilføjer automatisk rock-arrangement og trommesæt",neg:"no drums, no bass, no full band, no rock arrangement, no distortion"},
  {id:"classical_guitar",dk:"Klassisk guitar",en:"classical guitar, nylon string guitar",cat:"Vestlige",char:"nylon strings, warm mellow tone, precise articulation, Spanish classical tradition",good:"solo classical guitar, nylon string, dry close mic, expressive rubato",styles:["arpeggiated chord pattern","single-note melodic line","tremolo technique","flamenco-inspired rasgueo","slow expressive rubato"],errors:"Forveksles med akustisk steel-string guitar",neg:"no steel string, no electric guitar, no drums, no bass, no full band"},
  {id:"slide_guitar",dk:"Slide guitar",en:"slide guitar, bottleneck guitar, resonator guitar",cat:"Vestlige",char:"gliding slide tones, smooth portamento between notes, bluesy or meditative quality",good:"solo slide guitar, slow legato glides, natural resonance, sparse phrasing",styles:["slow meditative glides","Delta blues slide phrases","Hawaiian lap steel style","sustained single-note bends","sparse interval slides"],errors:"Suno tilføjer blues-band eller country-arrangement automatisk",neg:"no drums, no bass, no full band, no blues rhythm section"},
  {id:"baritone_guitar",dk:"Baryton guitar",en:"baritone guitar, low-tuned guitar, extended range guitar",cat:"Vestlige",char:"deep resonant low register, warm dark tone, cinematic or experimental potential",good:"solo baritone guitar, slow dark phrasing, natural room tone, sparse chords",styles:["slow dark chord progressions","single low-register melodic line","drone-like open tuning","cinematic sparse strumming","low riff with long decay"],errors:"Suno tolker det som bas-guitar eller regular guitar",neg:"no electric bass, no drum kit, no full band, no pop arrangement"},
  {id:"twelve_string_guitar",dk:"12-strenget guitar",en:"12-string guitar, twelve string acoustic guitar",cat:"Vestlige",char:"rich shimmering chorus-like tone, doubled strings, full resonant sound",good:"12-string guitar, open chord strumming, natural reverb, no other instruments",styles:["open chord strumming","arpeggiated pattern with shimmer","slow sustained chord wash","fingerpicked melodic line","gentle percussive strum"],errors:"Suno genererer typisk et fuldt band oven på 12-strenget guitar",neg:"no drums, no bass, no full band, no electric instruments"},
  {id:"cello",dk:"Cello",en:"cello, solo cello",cat:"Vestlige",char:"rich warm bowed strings, low register, expressive vibrato",good:"solo cello, long bowed notes, natural reverb",errors:"Suno tilføjer strygerkvartet eller orkester",neg:"no orchestra, no string ensemble, no drums"},
  {id:"violin",dk:"Violin",en:"violin, solo violin",cat:"Vestlige",char:"bright singing tone, bowed strings, wide dynamic range",good:"solo violin, lyrical bowing, warm room reverb",errors:"Suno tilføjer orkester eller violinensemble",neg:"no orchestra, no string section, no drums, no full band"},
  {id:"flute",dk:"Fløjte",en:"flute, concert flute",cat:"Vestlige",char:"bright airy tone, breathy pianissimo to bright forte",good:"solo flute, breathy tone, sparse melodic phrases",errors:"Suno tilføjer orkestral baggrund",neg:"no orchestra, no drums, no full arrangement"},
  {id:"organ",dk:"Orgel",en:"pipe organ, church organ",cat:"Vestlige",char:"sustained drone-like chords, rich overtones",good:"solo pipe organ, long sustained chords, cathedral reverb",errors:"Suno blander med synth",neg:"no electric organ, no synth, no drums"},
  {id:"synth_pad",dk:"Synth pad",en:"synth pad, ambient synthesizer pad",cat:"Vestlige",char:"slow attack, sustained evolving texture, smooth harmonic wash",good:"solo synth pad, evolving texture, slow filter movement",errors:"Suno tilføjer beat og bas automatisk",neg:"no drums, no bass, no arpeggios, no melody"},
  {id:"drum_kit",dk:"Trommesæt",en:"acoustic drum kit, live drums",cat:"Vestlige",char:"full dynamic kit, snare crack, bass drum punch",good:"live acoustic drum kit, tight close mic",errors:"Suno tilføjer fuldt band automatisk",neg:"no guitar, no bass, no piano, no full band"},
  {id:"frame_drum_west",dk:"Rammetromme",en:"frame drum, tar, bodhran",cat:"Vestlige",char:"warm skin tone, hand played, earthy rhythmic texture",good:"solo frame drum, hand played, natural resonance",errors:"Suno tilføjer fuldt perkussionsensemble",neg:"no drum kit, no electric bass, no melody"},
  {id:"tanpura",dk:"Tanpura drone",en:"tanpura drone, tambura drone, continuous indian drone",cat:"Indiske",char:"continuous four-string drone, warm shimmering overtones",good:"tanpura drone only, continuous sustained drone, no melody",styles:["pure open string drone","slow cyclical strumming pattern","minimal overtone shimmer","static non-evolving drone","very gradual resonance build"],errors:"Suno tilføjer melodi eller rytme ovenpå dronen",neg:"no melody, no rhythm, no tabla, no chord changes"},
  {id:"bansuri",dk:"Bansuri",en:"bansuri, indian bamboo flute, breathy bansuri",cat:"Indiske",char:"breathy warm bamboo tone, microtonal ornaments",good:"solo bansuri, breathy tone, slow alap phrases, long silences",styles:["breathy overblown tone","slow meditative alap phrases","long held single tones","sparse interval leaps","natural breath noise texture","minimal ornamentation"],errors:"Suno tilføjer vestlig flute-lyd eller orkester",neg:"no western flute, no orchestra, no drums"},
  {id:"esraj",dk:"Esraj",en:"esraj, indian bowed string instrument, dilruba-like esraj, sympathetic strings",cat:"Indiske",char:"bowed indian string instrument, warm resonant sympathetic strings, singing melancholic tone",good:"solo esraj, slow sustained bowing, indian classical ornamentation, sympathetic resonance",styles:["bowed esraj played like violin or viola","long legato bow strokes","slow expressive bowing","sustained arco phrasing","minimal melodic ornamentation","meditative single-note sustain","sparse alap-style phrasing"],errors:"Suno forveksler ofte esraj med violin, sarangi eller cinematic strings",neg:"no violin section, no orchestra, no cinematic strings, no cello ensemble, no western classical arrangement, no epic soundtrack"},
  {id:"sitar",dk:"Sitar",en:"sitar, indian sitar",cat:"Indiske",char:"plucked fretted strings, buzzing jawari tone, raga ornaments",good:"solo sitar, raga improvisation, natural reverb",errors:"Suno tilføjer pop-arrangement eller film score",neg:"no drums, no bass, no western arrangement"},
  {id:"tabla",dk:"Tabla",en:"tabla, indian tabla drums",cat:"Indiske",char:"tuned hand drums, precise bols, complex rhythm cycles",good:"solo tabla, precise hand drumming, dry close mic",styles:["steady tintal groove","sparse isolated strokes","call-and-response patterns","gradual rhythmic build","energetic but controlled"],errors:"Suno tilføjer fuldt indisk ensemble",neg:"no sitar, no harmonium, no full ensemble, no melody"},
  {id:"shruti_box",dk:"Shruti box",en:"shruti box, indian shruti drone",cat:"Indiske",char:"continuous reed drone, warm sustained tones",good:"shruti box drone, continuous sustained harmony, no melody",errors:"Suno tilføjer melodi og rytme",neg:"no melody, no rhythm, no tabla, no chord progression"},
  {id:"harmonium",dk:"Harmonium",en:"harmonium, indian harmonium, pump organ",cat:"Indiske",char:"reed organ, warm sustained chords, devotional kirtan tradition",good:"solo harmonium, slow chord progressions, devotional atmosphere",errors:"Forveksles med vestlig orgel",neg:"no western organ, no drums, no pop arrangement"},
  {id:"gangsa",dk:"Gangsa",en:"balinese gangsa, gamelan metallophone, bright interlocking gamelan pattern",cat:"Gamelan",char:"bright metallic bronze keys, fast shimmering attack, cyclical loop",good:"solo balinese gangsa loop, simple repeating bronze metallophone riff",styles:["slow single-note pattern","fast interlocking kotekan loop","single struck tone with long decay","hypnotic minimal repeating motif","gradual tempo acceleration"],errors:"Suno tilføjer metal guitar, cinematic drums",neg:"no electric guitar, no rock, no drum kit, no vocals, no full orchestra"},
  {id:"gong_ageng",dk:"Gong Ageng",en:"gong ageng, large balinese gong, deep resonant gong",cat:"Gamelan",char:"massive deep resonant bronze gong, slow cycle marker",good:"solo gong ageng, single deep resonant strike, long natural decay",errors:"Suno tilføjer cinematic hits eller orkester",neg:"no orchestra, no cinematic drums, no full ensemble"},
  {id:"kendang",dk:"Kendang",en:"kendang, balinese kendang, gamelan drum",cat:"Gamelan",char:"double-headed barrel drum, hand played",good:"solo kendang, hand drum patterns, driving gamelan rhythm",errors:"Forveksles med tabla eller djembe",neg:"no tabla, no djembe, no drum kit, no western percussion"},
  {id:"oud",dk:"Oud",en:"oud, arabic oud, turkish oud",cat:"Mellemøstlige",char:"fretless lute, warm dark tone, maqam ornamentation",good:"solo oud, maqam improvisation, expressive taksim",errors:"Forveksles med guitar eller sitar",neg:"no guitar, no sitar, no drums, no western arrangement"},
  {id:"ney",dk:"Ney fløjte",en:"ney flute, arabic ney, breathy reed flute",cat:"Mellemøstlige",char:"breathy open-ended reed flute, microtonal ornaments",good:"solo ney, breathy tone, slow maqam phrases, long silences",errors:"Forveksles med vestlig fløjte eller bansuri",neg:"no western flute, no bansuri, no drums"},
  {id:"duduk",dk:"Duduk",en:"duduk, armenian duduk, double-reed oboe",cat:"Mellemøstlige",char:"warm dark double-reed tone, mournful expressive quality",good:"solo duduk, mournful melody, long sustained tones",errors:"Forveksles med oboe eller klarinet",neg:"no oboe, no clarinet, no orchestra, no drums"},
  {id:"darbuka",dk:"Darbuka",en:"darbuka, doumbek, goblet drum",cat:"Mellemøstlige",char:"goblet-shaped drum, bright treble strokes, complex maqam rhythms",good:"solo darbuka, complex arabic rhythm, dry close mic",errors:"Forveksles med tabla eller bongo",neg:"no tabla, no bongo, no drum kit, no melody"},
  {id:"shakuhachi",dk:"Shakuhachi",en:"shakuhachi, japanese bamboo flute, breathy shakuhachi",cat:"Østasiatiske",char:"breathy end-blown bamboo, zen meditative quality, long silences",good:"solo shakuhachi, breathy tone, long silences, meditative phrases",styles:["meri-kari pitch bending","slow breath-tone phrases","long extended single tones","multiphonic breath texture","sparse honkyoku-style phrasing","natural air and breath noise"],errors:"Forveksles med vestlig fløjte eller bansuri",neg:"no western flute, no bansuri, no orchestra, no drums"},
  {id:"koto",dk:"Koto",en:"koto, japanese koto, 13-string zither",cat:"Østasiatiske",char:"plucked zither, bright clear tone, pentatonic Japanese scales",good:"solo koto, delicate plucking, Japanese pentatonic",errors:"Forveksles med harp eller guzheng",neg:"no harp, no guzheng, no western strings, no drums"},
  {id:"erhu",dk:"Erhu",en:"erhu, chinese erhu, two-string fiddle",cat:"Østasiatiske",char:"bowed two-string fiddle, nasal singing tone, expressive glissandi",good:"solo erhu, expressive bowing, pentatonic melody",errors:"Forveksles med violin eller sarangi",neg:"no violin, no sarangi, no orchestra, no drums"},
  {id:"udu",dk:"Udu",en:"udu drum, nigerian udu, clay pot drum",cat:"Afrikanske",char:"clay pot drum, deep resonant bass pop and airy overtone",good:"solo udu drum, dry close mic, sparse isolated hits",errors:"Suno tilføjer full percussion ensemble",neg:"no bass, no drum kit, no melody, no full arrangement"},
  {id:"djembe",dk:"Djembe",en:"djembe, west african djembe",cat:"Afrikanske",char:"goblet drum, bright slap and deep bass tone",good:"solo djembe, bright slap and bass tones",errors:"Forveksles med darbuka eller bongo",neg:"no darbuka, no bongo, no drum kit, no melody"},
  {id:"kalimba",dk:"Kalimba",en:"kalimba, thumb piano, african thumb piano",cat:"Afrikanske",char:"plucked metal tines, bright tinkling tone, gentle meditative quality",good:"solo kalimba, gentle plucking, sparse simple melody",errors:"Suno tilføjer pop-arrangement eller trommer",neg:"no drums, no bass, no pop arrangement"},
  {id:"mbira",dk:"Mbira",en:"mbira, mbira dzavadzimu, zimbabwe mbira",cat:"Afrikanske",char:"plucked metal keys, buzzing resonator, cyclical interlocking patterns",good:"solo mbira, cyclical interlocking patterns, natural buzzing resonance",errors:"Forveksles med kalimba eller xylofon",neg:"no kalimba, no xylophone, no drums"},
  {id:"hardanger",dk:"Hardangerfele",en:"hardanger fiddle, hardingfele, norwegian hardanger violin",cat:"Nordisk",char:"bowed fiddle with sympathetic understrings, rich overtone resonance",good:"solo hardanger fiddle, norwegian folk tune, sympathetic drone strings",errors:"Forveksles med violin eller cello",neg:"no violin, no cello, no orchestra, no drums"},
  {id:"nyckelharpa",dk:"Nøgleharpe",en:"nyckelharpa, swedish keyed fiddle",cat:"Nordisk",char:"keyed bowed string, rich sympathetic resonance, swedish folk tradition",good:"solo nyckelharpa, swedish folk melody, sympathetic resonance",errors:"Forveksles med hurdy-gurdy eller violin",neg:"no hurdy-gurdy, no violin, no orchestra, no drums"},
  {id:"jaw_harp",dk:"Mundharpe",en:"jaw harp, jews harp, mouth harp",cat:"Nordisk",char:"metallic twanging overtone, rhythmic pulsing, trance-inducing repetition",good:"solo jaw harp, repetitive rhythmic drone, metallic buzzing overtone",errors:"Suno tilføjer full band",neg:"no drums, no bass, no full band, no melody"},
];

const CATS = ["Alle","Vestlige","Indiske","Gamelan","Mellemøstlige","Østasiatiske","Afrikanske","Nordisk"];
const CAT_COLORS = {
  "Vestlige":     {bg:"#1a1f2e",border:"#2a3a5c",dot:"#4a7fc1",label:"#7aaae8"},
  "Indiske":      {bg:"#1e1a18",border:"#4a2e18",dot:"#c4722a",label:"#e8a06a"},
  "Gamelan":      {bg:"#1a1e18",border:"#2a4020",dot:"#5a9e40",label:"#88c870"},
  "Mellemøstlige":{bg:"#1e1a26",border:"#3a2a50",dot:"#8a5ac8",label:"#b898e8"},
  "Østasiatiske": {bg:"#1a1e22",border:"#1e3a48",dot:"#3a9ab8",label:"#70c8e0"},
  "Afrikanske":   {bg:"#1e1c18",border:"#483820",dot:"#c89840",label:"#e8c870"},
  "Nordisk":      {bg:"#181e1e",border:"#1e3838",dot:"#3a9898",label:"#70c8c8"},
};

const DANISH_MAP = {"stille":"quiet minimal sparse","mørk":"dark brooding shadowy","mørkt":"dark brooding shadowy","luftig":"airy spacious open","rituel":"ritual ceremonial sacred","ensomt":"solitary isolated lonely","filmisk":"cinematic orchestral sweeping","ikke for meget":"minimal restrained no excess","kun ét instrument":"solo single instrument only","ingen melodi":"no melody no musical phrases","mere drone":"sustained drone continuous tone","mere organisk":"organic acoustic natural","tung":"heavy dense low","let":"light delicate gentle","hurtig":"fast uptempo energetic","langsom":"slow meditative unhurried","rå":"raw lo-fi unpolished","mystisk":"mysterious enigmatic otherworldly","nordisk":"nordic scandinavian folk"};

//  Intents 

const INTENTS = [
  {id:"auto",     label:"Auto",            desc:"Let the app decide"},
  {id:"groove",   label:"Groove / Loop",   desc:"Rhythmic, hypnotic, repeating"},
  {id:"full",     label:"Full Song",       desc:"Verse, chorus, structure"},
  {id:"underscore",label:"Underscore",     desc:"Background film/TV bed"},
  {id:"solo",     label:"Solo Instrument", desc:"One instrument, nothing else"},
  {id:"drone",    label:"Drone / Texture", desc:"Static, sustained, ambient"},
  {id:"perc",     label:"Percussion",      desc:"Rhythm-first, no melody"},
  {id:"outro",    label:"Outro / Extension",desc:"Fade, decay, wind-down"},
];

//  Presets 

const PRESETS = [
  {name:"Minimal shamanic ambient",tag:"Ritual · Drone",Icon:Sparkles,iconBg:"rgba(168,85,247,0.12)",iconColor:"#c084fc",input:"Shamansk ritual ambient med frame drum, meget sparse, ingen melodi, dybe undertoner",sliders:{complexity:15,brightness:20,organic:85,rhythm:30,melodic:10,traditional:40},vocal:"no vocals",genre:"shamanic",tempo:"very slow (40-60 BPM)",structure:"ambient",outputType:"ambient bed",duration:180,selectedInstruments:[],intent:"drone"},
  {name:"Solo instrument",tag:"Neo-classical · Sparse",Icon:Drum,iconBg:"rgba(34,197,94,0.12)",iconColor:"#86efac",input:"Kun ét instrument  solo cello, ingen andre instrumenter overhovedet",sliders:{complexity:5,brightness:40,organic:90,rhythm:20,melodic:50,traditional:60},vocal:"no vocals",genre:"neo-classical",tempo:"slow (60-80 BPM)",structure:"instrumental",outputType:"Suno Studio single instrument",duration:120,selectedInstruments:["cello"],intent:"solo"},
  {name:"Cinematic underscore",tag:"Film · Orchestral",Icon:Film,iconBg:"rgba(249,115,22,0.12)",iconColor:"#fdba74",input:"Filmisk emotionelt underscore til en trist scene, orkestral, ingen sang",sliders:{complexity:70,brightness:35,organic:60,rhythm:40,melodic:80,traditional:55},vocal:"no vocals",genre:"cinematic",tempo:"slow (60-80 BPM)",structure:"full song",outputType:"detailed prompt",duration:180,selectedInstruments:[],intent:"underscore"},
  {name:"Dark ritual drone",tag:"Drone · Static",Icon:Flame,iconBg:"rgba(239,68,68,0.12)",iconColor:"#fca5a5",input:"Mørk rituel drone, én konstant tone, ingen melodi, statisk",sliders:{complexity:5,brightness:5,organic:70,rhythm:5,melodic:5,traditional:30},vocal:"no vocals",genre:"dark ambient",tempo:"no tempo",structure:"ambient",outputType:"loop",duration:300,selectedInstruments:["tanpura"],intent:"drone"},
  {name:"Sparse Nordic folk",tag:"Nordic · Melancholic",Icon:Trees,iconBg:"rgba(20,184,166,0.12)",iconColor:"#5eead4",input:"Nordisk folk, nyckelharpa, melankolsk, stille, naturlig klang",sliders:{complexity:30,brightness:40,organic:95,rhythm:35,melodic:65,traditional:85},vocal:"single voice",genre:"nordic folk",tempo:"slow (60-80 BPM)",structure:"full song",outputType:"detailed prompt",duration:180,selectedInstruments:["nyckelharpa"],intent:"auto"},
  {name:"Tight Loop Builder",tag:"Loop · Stable · Repeat",Icon:Repeat,iconBg:"rgba(59,130,246,0.12)",iconColor:"#93c5fd",input:"simple repeating loop, stable rhythm, no variation, no fills, consistent timing, loopable structure",sliders:{complexity:10,brightness:50,organic:50,rhythm:75,melodic:30,traditional:60},vocal:"no vocals",genre:"ambient",tempo:"medium (80-110 BPM)",structure:"loop",outputType:"loop",duration:60,selectedInstruments:[],intent:"groove"},
  {name:"Percussion Only",tag:"Rhythm · Raw · Isolated",Icon:Drum,iconBg:"rgba(245,158,11,0.12)",iconColor:"#fcd34d",input:"percussion only, no melody, no harmony, raw rhythmic texture, isolated drums, no bass, no synths",sliders:{complexity:30,brightness:45,organic:70,rhythm:90,melodic:5,traditional:50},vocal:"no vocals",genre:"ritual",tempo:"medium (80-110 BPM)",structure:"instrumental",outputType:"kort prompt",duration:120,selectedInstruments:[],intent:"perc"},
  {name:"Meditation / Zen",tag:"Calm · Drone · Still",Icon:Circle,iconBg:"rgba(13,148,136,0.12)",iconColor:"#5eead4",input:"meditative drone, extremely calm, slow breathing rhythm, minimal elements, no melody, no structure",sliders:{complexity:5,brightness:40,organic:75,rhythm:5,melodic:5,traditional:40},vocal:"no vocals",genre:"meditative",tempo:"very slow (40-60 BPM)",structure:"ambient",outputType:"ambient bed",duration:300,selectedInstruments:[],intent:"drone"},
  {name:"Breathy Bansuri Minimal",tag:"Air · Solo · Sparse",Icon:Wind,iconBg:"rgba(14,165,233,0.12)",iconColor:"#7dd3fc",input:"breathy bansuri flute solo, very sparse phrasing, long pauses, soft air tone, no accompaniment",sliders:{complexity:8,brightness:50,organic:90,rhythm:5,melodic:40,traditional:55},vocal:"no vocals",genre:"meditative",tempo:"very slow (40-60 BPM)",structure:"instrumental",outputType:"Suno Studio single instrument",duration:180,selectedInstruments:["bansuri"],intent:"solo"},
  {name:"Dark Electronic",tag:"Dark · Synth · Pulse",Icon:Zap,iconBg:"rgba(124,58,237,0.12)",iconColor:"#c084fc",input:"dark electronic music, deep bass, pulsing synths, minimal melody, moody atmosphere",sliders:{complexity:60,brightness:10,organic:15,rhythm:70,melodic:30,traditional:20},vocal:"no vocals",genre:"electronic",tempo:"medium fast (110-130 BPM)",structure:"full song",outputType:"detailed prompt",duration:180,selectedInstruments:[],intent:"groove"},
  {name:"Broken Rhythm Experimental",tag:"Glitch · Irregular · Abstract",Icon:Shuffle,iconBg:"rgba(217,70,239,0.12)",iconColor:"#e879f9",input:"experimental broken rhythm, irregular timing, fragmented beats, glitch textures, no steady groove",sliders:{complexity:70,brightness:35,organic:20,rhythm:60,melodic:15,traditional:5},vocal:"no vocals",genre:"experimental",tempo:"medium (80-110 BPM)",structure:"instrumental",outputType:"kort prompt",duration:120,selectedInstruments:[],intent:"auto"},
  {name:"Outro / Extension",tag:"Fade · Decay · Wind-down",Icon:Waves,iconBg:"rgba(6,182,212,0.12)",iconColor:"#67e8f9",input:"soft outro extension, reduce density, no new lead melody, warm decay, lingering resonance",sliders:{complexity:20,brightness:45,organic:75,rhythm:15,melodic:30,traditional:50},vocal:"no vocals",genre:"ambient",tempo:"slow (60-80 BPM)",structure:"ambient",outputType:"ambient bed",duration:120,selectedInstruments:[],intent:"outro"},
];

const SLIDER_CFG = [
  {key:"complexity",left:"Minimalistisk",right:"Fyldigt",color:"#5a8fc8",Icon:Grid3X3},
  {key:"brightness",left:"Mørkt",right:"Lyst",color:"#c8a840",Icon:Moon},
  {key:"organic",left:"Elektronisk",right:"Organisk",color:"#5aaa60",Icon:Leaf},
  {key:"rhythm",left:"Flydende",right:"Rytmisk",color:"#c85a8a",Icon:Activity},
  {key:"melodic",left:"Tekstur",right:"Melodisk",color:"#8a5ac8",Icon:Music},
  {key:"traditional",left:"Eksperimenterende",right:"Traditionelt",color:"#3aacac",Icon:Atom},
];

const TABS = ["Compose","Instruments","Structure","Output","Knowledge"];

const KNOWLEDGE_SECTIONS = [
  {label:"Pitfalls",color:"#e05a6a",items:["Suno tilføjer ofte ekstra instrumenter  brug 'only' og 'no other instruments' eksplicit","Drones er svære  mange negative tags nødvendige","Pop-struktur er Sunos default  sig eksplicit 'no pop structure, no chorus'","Lange pauser: 'long silences, sparse, no continuous sound'","BPM er ikke garanteret  beskriv følelse også"]},
  {label:"Genre tags",color:"#7c6ef5",items:["ambient","drone","dark ambient","neo-classical","folk","nordic folk","shamanic","ritual","cinematic","minimalist","experimental","meditative","lo-fi","acoustic","electronic"]},
  {label:"Mood tags",color:"#c8a840",items:["dark","brooding","ethereal","melancholic","mysterious","haunting","sacred","peaceful","desolate","floating","sparse","raw","ancient","liminal","vast"]},
  {label:"Negative tags",color:"#e05a6a",items:["no drums","no melody","no vocals","no chord changes","no pop structure","no extra instruments","no arpeggios","no cinematic climax","no beat","no bass","no synths","no rhythm","no harmony","no musical phrases","no arrangement","no full band"]},
  {label:"Structure tags",color:"#3ecfcf",items:["[Intro]","[Verse]","[Chorus]","[Bridge]","[Outro]","[Instrumental]","[Ambient Texture]","[Drone]","[No Drums]","[No Vocals]","[Minimal Arrangement]","[Solo Instrument Only]","[Extended Outro]","[Fade Out]","[Interlude]","[Spoken Word]","[Whispered]"]},
  {label:"Control Tags",color:"#a78bfa",items:["very minimal","extremely sparse","low dynamic range","no variation","barely audible","slow evolving","static texture","no progression","gradual build","no climax","solo instrument only","no other instruments","isolated recording","single layer","close mic","dry recording","wide reverb","distant","intimate","mono"]},
];

//  Helpers 

function translateDanish(t){
  let r=t.toLowerCase();
  for(const[dk,en]of Object.entries(DANISH_MAP))r=r.replace(new RegExp(dk,"gi"),en);
  return r;
}

const GROOVE_WORDS=["groove","rhythm","pulse","beat","loop","looping","motif","riff","tabla","percussion","upbeat","bpm","cyclical","trance","build-up","build up","world-fusion","world fusion","rhythmic","syncopated","driving"];
const MELODY_WORDS=["motif","riff","catchy","melody","phrasing","lead","theme","world-fusion","world fusion","melodic","phrase"];
const DRONE_WORDS=["drone","texture","sustained","static","tonal center","ambience","ambient pad","continuous","monotone"];
const PERC_IDS=["tabla","drum","darbuka","kendang","djembe","udu"];

function hasAny(text,words){return words.some(w=>text.toLowerCase().includes(w));}
function hasPercInstr(ids){return ids.some(id=>PERC_IDS.some(p=>id.includes(p)));}

//  Mode Detection 

function detectMode({intent,sliders,outputType,instrMode,genre,structure,selectedInstruments,translated}){
  const{melodic,rhythm}=sliders;
  // Explicit intent always wins (except auto)
  if(intent&&intent!=="auto"){
    if(intent==="solo"&&selectedInstruments.length===1)return"solo";
    if(intent==="drone")return"drone";
    if(intent==="groove"||intent==="perc")return"groove";
    if(intent==="underscore"||intent==="full")return"cinematic";
    if(intent==="outro")return"outro";
    if(intent==="solo"&&selectedInstruments.length!==1)return"ambient"; // fallback
  }
  // Percussion instruments  never drone
  if(hasPercInstr(selectedInstruments))return"groove";
  // Groove language in text  never drone
  if(hasAny(translated,GROOVE_WORDS))return"groove";
  // Solo: must have exactly 1 instrument + instrMode
  if((instrMode==="solo"||outputType==="Suno Studio single instrument")&&selectedInstruments.length===1)return"solo";
  // Drone: only if explicit drone language or very low melodic+rhythm
  const hasDroneLang=hasAny(translated,DRONE_WORDS)||genre==="dark ambient"||genre==="meditative";
  if(hasDroneLang&&melodic<20&&rhythm<25&&!hasPercInstr(selectedInstruments))return"drone";
  if(genre==="cinematic"||genre==="neo-classical")return"cinematic";
  if(genre==="experimental")return"experimental";
  if(melodic<15&&rhythm<20&&(outputType==="loop"||outputType==="ambient bed"||structure==="ambient"))return"drone";
  return"ambient";
}

//  Timeline Builder 

function buildTimeline({mode,duration,instrData,intent,exactBpm,translated}){
  const lines=[];
  const fmtTime=s=>Math.floor(s/60)+":"+String(s%60).padStart(2,"0");
  const hasTable=instrData.some(i=>i.id==="tabla"||i.id==="kendang");
  const tableEntry=instrData.find(i=>i.id==="tabla"||i.id==="kendang");
  const soloInstr=instrData.length===1?instrData[0]:null;

  if(mode==="groove"||intent==="groove"||intent==="perc"){
    lines.push("[Instrumental Intro - establish core loop and texture]");
    if(duration>90)lines.push("[Build - add layers gradually, hypnotic motif repeating]");
    if(hasTable&&duration>60){
      const t=Math.min(Math.round(duration*0.35/15)*15,90);
      lines.push("["+fmtTime(t)+" "+(tableEntry?tableEntry.dk:"Tabla")+" enters - energetic but controlled]");
    }
    if(duration>180)lines.push("[Final Minute - percussion thins out, more spacious]");
    if(duration>90)lines.push("[Soft Outro - warm decay, lingering resonance]");
    if(duration>60)lines.push("[Fade Out]");
  } else if(mode==="solo"){
    lines.push("[Instrumental]");
    if(soloInstr)lines.push("[Solo "+soloInstr.dk+" - intimate, sparse phrasing]");
    lines.push("[No Vocals]","[Sparse Performance]");
    if(duration>120)lines.push("[Extended Outro]");
  } else if(mode==="drone"){
    lines.push("[Drone]","[Minimal Movement]","[No Vocals]","[Slow Evolution]");
    if(duration>180)lines.push("[Second Phase - very gradual harmonic shift]");
    lines.push("[Extended Outro]","[Fade Out]");
  } else if(intent==="outro"){
    lines.push("[Continue existing musical material]","[Reduce density gradually]","[No new lead melody]","[Soft ending]","[Fade Out]");
  } else if(mode==="cinematic"||intent==="underscore"){
    lines.push("[Instrumental Intro - sparse and atmospheric]");
    if(duration>90)lines.push("[Build - emotional swell, subtle tension]");
    if(duration>150)lines.push("[Climax - controlled emotional peak]");
    lines.push("[Resolution - release, decay]","[Extended Outro]");
  } else {
    // ambient / experimental / fallback
    lines.push("[Instrumental]","[Ambient Texture]","[No Vocals]");
    if(duration>150)lines.push("[Interlude]");
    if(duration>210)lines.push("[Second Interlude]");
    if(duration>90)lines.push("[Extended Outro]");
    if(duration>300)lines.push("[Fade Out]");
  }
  return lines.join("\n");
}

//  Negative Tags 

const MODE_NEG_PRIORITY={
  drone:["no melody","no musical phrases","no chord progression","no beat","no rhythm","no drums","no arpeggios","no chord changes"],
  solo:["no other instruments","no orchestra","no string ensemble","no full band","no bass","no synths","no vocals","no singing"],
  groove:["no vocals","no singing","no chord changes","no key change","no orchestral climax","no chaotic percussion","no pop structure","no extra instruments"],
  cinematic:["no drums","no vocals","no full band","no pop structure","no bass guitar","no electric guitar","no synth"],
  ambient:["no melody","no musical phrases","no chord progression","no beat","no rhythm","no vocals","no drums","no pop structure"],
  outro:["no new melody","no new lead instrument","no chorus","no dramatic climax","no full band re-entry"],
  experimental:["no pop structure","no chord changes","no melody","no rhythm","no vocals","no full band","no orchestra"],
};

function buildNegativeTags({mode,neg,instrNeg,sliders,vocal,translated,selectedInstruments,instrMode}){
  const{complexity,melodic,rhythm}=sliders;
  const isGroovish=mode==="groove"||hasAny(translated,GROOVE_WORDS)||hasPercInstr(selectedInstruments);
  const isMelodic=hasAny(translated,MELODY_WORDS)||melodic>30;
  const multi=selectedInstruments.length>1;

  const base=[...neg,...instrNeg];

  // Remove contradictory tags
  const filtered=base.filter(n=>{
    const nl=n.toLowerCase();
    if(isGroovish&&(nl==="no rhythm"||nl==="no beat"||nl==="no drums"))return false;
    if(isMelodic&&(nl==="no melody"||nl==="no musical phrases"||nl==="no chord progression"))return false;
    if(multi&&(nl.includes("solo only")||nl.includes("no other instruments")&&instrMode!=="forbid_others"))return false;
    return true;
  });

  const priority=MODE_NEG_PRIORITY[mode]||MODE_NEG_PRIORITY["ambient"];
  const deduped=[...new Set(filtered)];
  deduped.sort((a,b)=>{
    const ai=priority.findIndex(p=>a.toLowerCase().includes(p.toLowerCase()));
    const bi=priority.findIndex(p=>b.toLowerCase().includes(p.toLowerCase()));
    return(ai===-1?999:ai)-(bi===-1?999:bi);
  });
  return deduped.slice(0,8);
}

//  Main Prompt Builder 

function buildPrompt({input,sliders,vocal,genre,tempo,structure,outputType,duration,selectedInstruments,instrMode,allowDrone,selectedKnowledgeTags=[],exactBpm="",keyCenter="",selectedPerformanceStyles=[],intent="auto"}){
  const translated=translateDanish(input);
  const mode=detectMode({intent,sliders,outputType,instrMode,genre,structure,selectedInstruments,translated});
  const isDrone=mode==="drone";
  const isSolo=mode==="solo"&&selectedInstruments.length===1;
  const isGroove=mode==="groove";
  const {complexity,brightness,organic,rhythm,melodic}=sliders;

  const moods=[];
  if(brightness<30)moods.push("dark","brooding");else if(brightness>70)moods.push("bright","uplifting");
  if(complexity<25)moods.push("sparse","minimal");else if(complexity>75)moods.push("dense","layered");
  if(organic>70)moods.push("organic","acoustic");else if(organic<30)moods.push("electronic","synthetic");

  const instrData=selectedInstruments.map(id=>INSTRUMENTS.find(i=>i.id===id)).filter(Boolean);
  const percussionSelected=instrData.some(i=>PERC_IDS.some(p=>i.id.includes(p)));

  // Build instrument description (never use good-field for multi-instrument)
  const instrDesc=instrData.map(i=>{
    if(isSolo)return"solo "+i.en+", "+i.char;
    return i.en+(i.char?", "+i.char:"");
  }).join("; ");
  const instrShort=instrData.map(i=>i.en.split(",")[0]).join(", ");

  const instrNeg=[...new Set(instrData.flatMap(i=>i.neg.split(", ")))];

  const neg=[];
  if(vocal==="no vocals")neg.push("no vocals","no singing");
  if(complexity<20&&!isGroove)neg.push("no complex arrangement","no extra instruments");
  if(melodic<15&&!hasAny(translated,MELODY_WORDS)&&!isGroove)neg.push("no melody","no musical phrases");
  if(rhythm<15&&!percussionSelected&&!isGroove)neg.push("no beat","no rhythm","no drums");
  if(isDrone)neg.push("no arpeggios","no chord changes","static tonal center");
  if(instrMode==="forbid_others"&&!isSolo)neg.push("no other instruments");

  const allNeg=buildNegativeTags({mode,neg,instrNeg,sliders,vocal,translated,selectedInstruments,instrMode});

  // Tempo + key
  const tempoText=exactBpm?(exactBpm+" BPM"):tempo;
  const keyText=keyCenter?("key center: "+keyCenter):null;
  const kTags=selectedKnowledgeTags.join(", ");
  const perfText=selectedPerformanceStyles.length>0?selectedPerformanceStyles.join(", "):null;

  //  Style Prompt 
  let styleParts=[];
  if(isSolo){
    styleParts=["solo "+instrData[0].en+" only","dry close microphone","no other instruments","sparse isolated performance","natural room tone",tempoText&&tempoText!=="no tempo"?tempoText:null,keyText,perfText,kTags||null];
  }else if(isDrone){
    styleParts=["continuous single sustained "+(instrData.length?instrData[0].en.split(",")[0]:genre)+" drone","static tonal center","meditative harmonic texture","no melody, no rhythm, no chord changes",...moods.slice(0,2),tempoText&&tempoText!=="no tempo"?tempoText:null,keyText,kTags||null];
  }else{
    // Build structured style prompt
    const coreIdea=translated.trim()?translated:genre;
    styleParts=[coreIdea,instrShort||null,...moods,tempoText&&tempoText!=="no tempo"?tempoText:null,keyText,perfText||null,(instrMode==="forbid_others"&&instrData.length)?"no other instruments":null,allowDrone?"with subtle sustained drone bed":null,kTags||null];
  }
  const style=styleParts.filter(Boolean).join(", ");

  //  Fast Audition Prompt (shorter, no negative list) 
  const auditParts=isSolo
    ?["solo "+instrData[0].en.split(",")[0],tempoText!=="no tempo"?tempoText:null,keyText,"sparse intimate performance","no other instruments"]
    :[translated.split(".")[0].trim(),instrShort||null,tempoText!=="no tempo"?tempoText:null,keyText,...moods.slice(0,2)];
  const fastAudit=auditParts.filter(Boolean).join(", ");

  //  Timeline / Structure 
  const timeline=buildTimeline({mode,duration,instrData,intent,exactBpm,translated});

  //  Title 
  const titleWords=translated.replace(/[^a-zA-Z0-9\s]/g,"").split(" ").slice(0,5).join(" ");
  const title=titleWords.charAt(0).toUpperCase()+titleWords.slice(1)||"Untitled";

  //  Suno Version (deduped) 
  const sunoRaw=[translated.split(".")[0].trim(),instrShort||null,tempoText!=="no tempo"?tempoText:null,keyText,...moods.slice(0,2),kTags||null];
  const seen=new Set();
  const sunoVersion=sunoRaw.filter(s=>{if(!s)return false;const k=s.toLowerCase().trim();if(seen.has(k))return false;seen.add(k);return true;}).join(", ");

  //  Reasoning 
  const reasoning=[];
  reasoning.push("Mode: "+mode+(intent!=="auto"?" (manual intent: "+intent+")":"")+".");
  if(isSolo)reasoning.push("Solo mode  1 instrument, strict isolation.");
  if(isDrone)reasoning.push("Drone mode  static tonal center, no rhythm.");
  if(isGroove)reasoning.push("Groove mode  percussion-safe, no contradictory rhythm negatives.");
  if(instrData.length>0)reasoning.push("Instruments: "+instrData.map(i=>i.dk).join(", ")+".");
  if(exactBpm)reasoning.push("BPM "+exactBpm+" inkluderet i alle outputs.");
  if(keyCenter)reasoning.push("Key "+keyCenter+" inkluderet.");

  const warnings=[];
  if(isDrone&&percussionSelected)warnings.push("Du har valgt perkussion men drone mode er aktiv  overvej at skifte intent til Groove.");
  if(isSolo&&selectedInstruments.length>1)warnings.push("Solo mode ignoreret  flere instrumenter valgt.");
  instrData.forEach(i=>warnings.push(i.dk+": "+i.errors));

  const sunoSettings=calcSunoSettings({sliders,outputType,instrMode:isSolo?"solo":instrMode,genre,mode});

  return{style,fastAudit,timeline,title,neg:allNeg,sunoVersion,reasoning,warnings,sunoSettings,mode,instrDesc};
}

//  Suno Settings 

function calcSunoSettings({sliders,outputType,instrMode,genre,mode}){
  const{complexity,organic,melodic,rhythm}=sliders;
  let weirdness,styleInfluence,weirdReason,styleReason,label;
  if(mode==="drone"||instrMode==="solo"){weirdness=5;styleInfluence=10;label="Drone/Solo";weirdReason="Maksimal stabilitet.";styleReason="Din prompt styrer næsten alt.";}
  else if(mode==="solo"){weirdness=Math.round(5+complexity*0.15);styleInfluence=Math.round(5+complexity*0.2);label="Solo";weirdReason="Præcision  lav variation.";styleReason="Lav  prompt styrer.";}
  else if(mode==="cinematic"){weirdness=Math.round(25+melodic*0.25);styleInfluence=Math.round(50+complexity*0.3);label="Cinematic";weirdReason="Middel variation giver naturlig dynamik.";styleReason="Høj  Suno bidrager med fylde.";}
  else if(mode==="groove"){weirdness=Math.round(30+rhythm*0.3);styleInfluence=Math.round(40+complexity*0.25);label="Groove";weirdReason="Groove profiterer af lidt variation.";styleReason="Middel  balanceret kontrol.";}
  else if(mode==="experimental"){weirdness=Math.round(55+organic*0.2);styleInfluence=Math.round(35+complexity*0.25);label="Experimental";weirdReason="Høj variation skaber overraskelse.";styleReason="Middel  plads til atmosfære.";}
  else{weirdness=Math.round((100-complexity)*0.15+(100-melodic)*0.15+(100-40)*0.25+organic*0.1+(100-rhythm)*0.1);styleInfluence=Math.round(complexity*0.3+melodic*0.25+(100-organic)*0.1+rhythm*0.1);label="Standard";weirdReason="Beregnet fra sliders.";styleReason=styleInfluence<30?"Lav":styleInfluence<60?"Middel":"Høj";}
  return{weirdness:Math.min(100,Math.max(0,weirdness)),styleInfluence:Math.min(100,Math.max(0,styleInfluence)),weirdReason,styleReason,mode:label};
}

//  Slider Component 

function SunoSlider({value,onChange,left,right,color,Icon}){
  return(
    <div>
      <style>{`.sr{-webkit-appearance:none;appearance:none;width:100%;height:4px;border-radius:2px;outline:none;cursor:pointer;border:none;padding:0;margin:0;}.sr::-webkit-slider-thumb{-webkit-appearance:none;width:16px;height:16px;border-radius:50%;background:#fff;border:2px solid var(--tc);box-shadow:0 0 6px var(--tc);cursor:pointer;}.sr::-moz-range-thumb{width:16px;height:16px;border-radius:50%;background:#fff;border:2px solid var(--tc);box-shadow:0 0 6px var(--tc);cursor:pointer;}`}</style>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
        <div style={{display:"flex",alignItems:"center",gap:6,minWidth:120}}><Icon size={13} color={color} style={{flexShrink:0}}/><span style={{fontSize:11,color:"#d4d4d8"}}>{left}</span></div>
        <span style={{fontSize:12,color,fontVariantNumeric:"tabular-nums",fontWeight:700,minWidth:28,textAlign:"center"}}>{value}</span>
        <span style={{fontSize:11,color:"#a1a1aa",minWidth:100,textAlign:"right"}}>{right}</span>
      </div>
      <input type="range" min={0} max={100} step={1} value={value} onChange={e=>onChange(+e.target.value)} className="sr" style={{background:`linear-gradient(to right,${color} 0%,${color} ${value}%,#20202a ${value}%,#20202a 100%)`,"--tc":color}}/>
    </div>
  );
}

//  App 

export default function App(){
  const ACC="#7c6ef5",ACC2="#3ecfcf";

  const[tab,setTab]=useState(0);
  const[input,setInput]=useState("");
  const[sliders,setSliders]=useState({complexity:40,brightness:50,organic:60,rhythm:40,melodic:50,traditional:50});
  const[vocal,setVocal]=useState("no vocals");
  const[genre,setGenre]=useState("ambient");
  const[tempo,setTempo]=useState("slow (60-80 BPM)");
  const[structure,setStructure]=useState("ambient");
  const[outputType,setOutputType]=useState("detailed prompt");
  const[duration,setDuration]=useState(180);
  const[result,setResult]=useState(null);
  const[copied,setCopied]=useState({});
  const[selectedInstruments,setSelectedInstruments]=useState([]);
  const[instrMode,setInstrMode]=useState("normal");
  const[allowDrone,setAllowDrone]=useState(false);
  const[instrSearch,setInstrSearch]=useState("");
  const[instrCat,setInstrCat]=useState("Alle");
  const[expandedInstr,setExpandedInstr]=useState(null);
  const[activePreset,setActivePreset]=useState(null);
  const[addedTag,setAddedTag]=useState(null);
  const[selectedKnowledgeTags,setSelectedKnowledgeTags]=useState([]);
  const[exactBpm,setExactBpm]=useState("");
  const[keyCenter,setKeyCenter]=useState("");
  const[selectedPerformanceStyles,setSelectedPerformanceStyles]=useState([]);
  const[intent,setIntent]=useState("auto");

  // Undo/Redo
  const historyRef=useRef([]);
  const redoRef=useRef([]);
  const isRestoringRef=useRef(false);
  const[canUndo,setCanUndo]=useState(false);
  const[canRedo,setCanRedo]=useState(false);

  const snapshotState=useCallback(()=>({input,sliders,vocal,genre,tempo,structure,outputType,duration,selectedInstruments,instrMode,allowDrone,selectedKnowledgeTags,activePreset,exactBpm,keyCenter,selectedPerformanceStyles,intent}),[input,sliders,vocal,genre,tempo,structure,outputType,duration,selectedInstruments,instrMode,allowDrone,selectedKnowledgeTags,activePreset,exactBpm,keyCenter,selectedPerformanceStyles,intent]);

  const restoreSnapshot=useCallback((snap)=>{
    isRestoringRef.current=true;
    setInput(snap.input);setSliders(snap.sliders);setVocal(snap.vocal);setGenre(snap.genre);
    setTempo(snap.tempo);setStructure(snap.structure);setOutputType(snap.outputType);
    setDuration(snap.duration);setSelectedInstruments(snap.selectedInstruments);
    setInstrMode(snap.instrMode);setAllowDrone(snap.allowDrone);
    setSelectedKnowledgeTags(snap.selectedKnowledgeTags||[]);setActivePreset(snap.activePreset);
    if(snap.exactBpm!==undefined)setExactBpm(snap.exactBpm);
    if(snap.keyCenter!==undefined)setKeyCenter(snap.keyCenter);
    if(snap.selectedPerformanceStyles!==undefined)setSelectedPerformanceStyles(snap.selectedPerformanceStyles);
    if(snap.intent!==undefined)setIntent(snap.intent);
    setTimeout(()=>{isRestoringRef.current=false;},0);
  },[]);

  const commitHistory=useCallback(()=>{
    if(isRestoringRef.current)return;
    historyRef.current=[...historyRef.current,snapshotState()];
    if(historyRef.current.length>100)historyRef.current=historyRef.current.slice(-100);
    redoRef.current=[];setCanUndo(true);setCanRedo(false);
  },[snapshotState]);

  const undo=useCallback(()=>{
    if(!historyRef.current.length)return;
    const prev=historyRef.current[historyRef.current.length-1];
    historyRef.current=historyRef.current.slice(0,-1);
    redoRef.current=[...redoRef.current,snapshotState()];
    restoreSnapshot(prev);setCanUndo(historyRef.current.length>0);setCanRedo(true);
  },[snapshotState,restoreSnapshot]);

  const redo=useCallback(()=>{
    if(!redoRef.current.length)return;
    const next=redoRef.current[redoRef.current.length-1];
    redoRef.current=redoRef.current.slice(0,-1);
    historyRef.current=[...historyRef.current,snapshotState()];
    restoreSnapshot(next);setCanUndo(true);setCanRedo(redoRef.current.length>0);
  },[snapshotState,restoreSnapshot]);

  const filtered=useMemo(()=>INSTRUMENTS.filter(i=>{
    const catOk=instrCat==="Alle"||i.cat===instrCat;
    const q=instrSearch.toLowerCase();
    return catOk&&(!q||i.dk.toLowerCase().includes(q)||i.en.toLowerCase().includes(q));
  }),[instrSearch,instrCat]);

  const effectiveInstrMode=selectedInstruments.length>1&&instrMode==="solo"?"normal":instrMode;
  const fmtDur=d=>d<60?d+"s":Math.floor(d/60)+":"+String(d%60).padStart(2,"0");
  const selData=selectedInstruments.map(id=>INSTRUMENTS.find(i=>i.id===id)).filter(Boolean);

  const toggleInstr=id=>{commitHistory();setSelectedInstruments(p=>p.includes(id)?p.filter(x=>x!==id):[...p,id]);};
  const soloInstr=id=>{commitHistory();setSelectedInstruments([id]);setInstrMode("solo");};

  const runBuild=useCallback((kTags)=>buildPrompt({input,sliders,vocal,genre,tempo,structure,outputType,duration,selectedInstruments,instrMode:effectiveInstrMode,allowDrone,selectedKnowledgeTags:kTags,exactBpm,keyCenter,selectedPerformanceStyles,intent}),[input,sliders,vocal,genre,tempo,structure,outputType,duration,selectedInstruments,effectiveInstrMode,allowDrone,exactBpm,keyCenter,selectedPerformanceStyles,intent]);

  const generate=()=>{if(!input.trim())return;setResult(runBuild(selectedKnowledgeTags));setTab(3);};

  const copyText=(key,text)=>{
    navigator.clipboard.writeText(text).catch(()=>{const el=document.createElement("textarea");el.value=text;document.body.appendChild(el);el.select();document.execCommand("copy");document.body.removeChild(el);});
    setCopied(p=>({...p,[key]:true}));setTimeout(()=>setCopied(p=>({...p,[key]:false})),2000);
  };

  const loadPreset=p=>{
    commitHistory();
    setInput(p.input);setSliders(p.sliders);setVocal(p.vocal);setGenre(p.genre);
    setTempo(p.tempo);setStructure(p.structure);setOutputType(p.outputType);
    setDuration(p.duration);setSelectedInstruments(p.selectedInstruments||[]);
    setActivePreset(p);setIntent(p.intent||"auto");setResult(null);setTab(0);
  };

  const addTagToInput=tag=>{
    commitHistory();
    setSelectedKnowledgeTags(prev=>{
      const next=prev.includes(tag)?prev.filter(t=>t!==tag):[...prev,tag];
      if(input.trim())setResult(runBuild(next));
      return next;
    });
    if(!selectedKnowledgeTags.includes(tag)){
      setInput(prev=>{const c=tag.trim();if(!c||prev.toLowerCase().includes(c.toLowerCase()))return prev;return prev.trim()?prev.trim()+", "+c:c;});
    }
    setAddedTag(tag);setTimeout(()=>setAddedTag(null),1000);
  };

  const savePromptAsTxt=()=>{
    if(!result)return;
    const lines=["SUNO PROMPT TRANSLATOR EXPORT","","TITLE:",result.title,"","FAST AUDITION PROMPT:",result.fastAudit,"","STYLE PROMPT:",result.style,"","STRUCTURE / TIMELINE:",result.timeline,"","NEGATIVE INSTRUCTIONS:",result.neg.join(", "),exactBpm?"":"","BPM:"+(exactBpm||"(from dropdown: "+tempo+")"),"KEY:"+(keyCenter||"(not specified)"),"INSTRUMENTS:"+(selData.map(i=>i.dk).join(", ")||"(none)"),"MODE:"+(result.mode||""),"WEIRDNESS:"+(result.sunoSettings?result.sunoSettings.weirdness:""),"STYLE INFLUENCE:"+(result.sunoSettings?result.sunoSettings.styleInfluence:""),"","NOTES:",result.reasoning?result.reasoning.join("\n"):""];
    const content=lines.join("\n");
    const safeTitle=(result.title||"suno-prompt").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
    try{const blob=new Blob([content],{type:"text/plain;charset=utf-8"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=(safeTitle||"suno-prompt")+".txt";document.body.appendChild(a);a.click();document.body.removeChild(a);URL.revokeObjectURL(url);}catch(e){alert("Download failed: "+e.message);}
  };

  // Styles
  const card=accent=>({background:"rgba(17,17,22,0.85)",borderRadius:16,padding:"1.5rem",marginBottom:"0.875rem",border:"1px solid "+(accent||"rgba(255,255,255,0.07)")});
  const sl={fontSize:10,fontWeight:700,letterSpacing:"0.14em",textTransform:"uppercase",color:"#a78bfa",margin:"0 0 1rem"};
  const inp={width:"100%",minHeight:90,fontSize:16,padding:"16px 18px 8px",background:"transparent",border:"none",color:"#f4f4f5",resize:"none",boxSizing:"border-box",fontFamily:"inherit",lineHeight:1.7,outline:"none"};
  const sel_={width:"100%",fontSize:12,padding:"8px 10px",background:"#0e0e16",border:"1px solid rgba(255,255,255,0.09)",borderRadius:8,color:"#d4d4d8",outline:"none"};
  const genBtn={width:"100%",padding:"14px",fontSize:13,fontWeight:600,border:"1px solid "+(input.trim()?ACC:"rgba(255,255,255,0.05)"),borderRadius:10,cursor:input.trim()?"pointer":"default",color:input.trim()?"#fff":"#3a3a50",letterSpacing:"0.07em",textTransform:"uppercase",transition:"all 0.2s",display:"flex",alignItems:"center",justifyContent:"center",gap:8,background:input.trim()?"linear-gradient(135deg,#5b4de0,"+ACC+")":"#16161e",boxShadow:input.trim()?"0 0 24px "+ACC+"44":"none"};

  const OUTPUT_SECTIONS=result?[
    {key:"audit",label:"Fast Audition Prompt",text:result.fastAudit,color:"#c8a840"},
    {key:"style",label:"Style Prompt",text:result.style,color:ACC},
    {key:"timeline",label:"Structure / Timeline",text:result.timeline,color:ACC2},
    {key:"neg",label:"Negative Instructions",text:result.neg.join(", "),color:"#e05a6a"},
    ...(result.knowledgeTags?[{key:"ktags",label:"Knowledge Tags",text:result.knowledgeTags,color:"#a78bfa"}]:[]),
    {key:"suno",label:"Suno Version",text:result.sunoVersion,color:ACC},
    {key:"full",label:"Full Package",text:"FAST AUDITION:\n"+result.fastAudit+"\n\nSTYLE PROMPT:\n"+result.style+"\n\nSTRUCTURE / TIMELINE:\n"+result.timeline+"\n\nNEGATIVE INSTRUCTIONS:\n"+result.neg.join(", ")+"\n\nSUNO VERSION:\n"+result.sunoVersion,color:ACC2},
  ]:[];

  return(
    <div style={{fontFamily:"'Inter','Helvetica Neue',sans-serif",background:"linear-gradient(160deg,#090911 0%,#07070a 100%)",color:"#d4d4d8",minHeight:"100vh",padding:"0 0 6rem"}}>

      {/* Header */}
      <div style={{padding:"2rem 2rem 1.25rem"}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}>
          <div style={{display:"flex",alignItems:"center",gap:12}}>
            <div style={{width:40,height:40,borderRadius:11,background:"linear-gradient(135deg,#5b4de0,"+ACC+")",display:"flex",alignItems:"center",justifyContent:"center",boxShadow:"0 0 20px "+ACC+"55",flexShrink:0}}>
              <AudioWaveform size={21} color="#fff"/>
            </div>
            <div>
              <h2 style={{fontSize:17,fontWeight:600,margin:0,color:"#f4f4f5",letterSpacing:"-0.03em"}}>Suno Prompt Translator</h2>
              <p style={{fontSize:11,color:ACC,margin:0,letterSpacing:"0.05em",opacity:0.8}}>Write · Translate · Refine · Copy</p>
            </div>
          </div>
          <div style={{display:"flex",gap:4}}>
            <button onClick={undo} disabled={!canUndo} title="Undo" style={{background:"none",border:"none",cursor:canUndo?"pointer":"default",color:canUndo?"#a0a0c0":"#2a2a3a",padding:6,display:"flex",alignItems:"center",borderRadius:8}}><Undo2 size={17}/></button>
            <button onClick={redo} disabled={!canRedo} title="Redo" style={{background:"none",border:"none",cursor:canRedo?"pointer":"default",color:canRedo?"#a0a0c0":"#2a2a3a",padding:6,display:"flex",alignItems:"center",borderRadius:8}}><Redo2 size={17}/></button>
            <button style={{background:"none",border:"none",cursor:"pointer",color:"#52526a",padding:6,display:"flex",alignItems:"center",borderRadius:8}}><HelpCircle size={18}/></button>
            <button style={{background:"none",border:"none",cursor:"pointer",color:"#52526a",padding:6,display:"flex",alignItems:"center",borderRadius:8}}><Settings size={18}/></button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{display:"flex",gap:1,padding:"0 1.5rem",marginBottom:"1.5rem",overflowX:"auto"}}>
        {TABS.map((t,i)=>{
          const active=tab===i;
          const badge=i===1&&selectedInstruments.length>0?selectedInstruments.length:null;
          return(
            <button key={t} onClick={()=>setTab(i)} style={{padding:"9px 16px",fontSize:12,fontWeight:active?600:400,color:active?ACC:"#a1a1aa",background:active?"rgba(124,110,245,0.1)":"transparent",border:"none",borderBottom:active?"2px solid "+ACC:"2px solid transparent",borderRadius:"8px 8px 0 0",cursor:"pointer",letterSpacing:"0.04em",whiteSpace:"nowrap",transition:"all 0.15s"}}>
              {t}{badge&&<span style={{marginLeft:6,fontSize:10,background:ACC,color:"#fff",borderRadius:10,padding:"1px 6px"}}>{badge}</span>}
            </button>
          );
        })}
      </div>

      <div style={{padding:"0 2rem"}}>

        {/*  COMPOSE  */}
        {tab===0&&(
          <>
            <div style={{marginBottom:"1rem"}}>
              <p style={{...sl,marginBottom:8}}>What do you want to create?</p>
              <div style={{background:"rgba(17,17,22,0.9)",border:"1px solid rgba(255,255,255,0.08)",borderRadius:14,overflow:"hidden"}}>
                <textarea value={input} onChange={e=>{commitHistory();setInput(e.target.value);}} placeholder="Beskriv din musik frit  stemning, instrumenter, tekstur, reference, BPM, toneart..." style={inp}/>
                <div style={{display:"flex",justifyContent:"flex-end",padding:"4px 14px 10px"}}>
                  <span style={{fontSize:11,color:"#52526a"}}>{input.length}/1000</span>
                </div>
              </div>

              {/* Intent selector */}
              <div style={{marginTop:10}}>
                <p style={{fontSize:10,color:"#52526a",margin:"0 0 6px",letterSpacing:"0.06em",textTransform:"uppercase"}}>Intent / Mode</p>
                <div style={{display:"flex",flexWrap:"wrap",gap:6}}>
                  {INTENTS.map(it=>{
                    const active=intent===it.id;
                    return(
                      <button key={it.id} onClick={()=>{commitHistory();setIntent(it.id);}} title={it.desc}
                        style={{fontSize:11,padding:"5px 12px",border:"1px solid "+(active?ACC:"rgba(255,255,255,0.08)"),borderRadius:20,background:active?"rgba(124,110,245,0.15)":"transparent",color:active?ACC:"#7070a0",cursor:"pointer",transition:"all 0.15s",fontWeight:active?600:400}}>
                        {it.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Active preset pill */}
              {activePreset&&(
                <div style={{display:"flex",alignItems:"center",gap:8,marginTop:10}}>
                  <div style={{display:"inline-flex",alignItems:"center",gap:8,padding:"6px 12px",borderRadius:999,background:activePreset.iconBg,border:"1px solid rgba(255,255,255,0.1)",fontSize:12,color:activePreset.iconColor}}>
                    <activePreset.Icon size={14}/><span>{activePreset.name}</span>
                    <button onClick={()=>setActivePreset(null)} style={{background:"none",border:"none",cursor:"pointer",color:activePreset.iconColor,fontSize:14,marginLeft:4,lineHeight:1,padding:0}}>×</button>
                  </div>
                </div>
              )}

              {/* Length + BPM/Key compact row */}
              <div style={{display:"flex",alignItems:"center",gap:12,marginTop:10,padding:"6px 2px"}}>
                <span style={{fontSize:11,color:"#8080b0",minWidth:50}}>Length</span>
                <input type="range" min={15} max={480} step={15} value={duration} onChange={e=>{commitHistory();setDuration(+e.target.value);}} style={{flex:1,accentColor:ACC,cursor:"pointer"}}/>
                <span style={{fontSize:12,color:"#d4d4d8",minWidth:45,textAlign:"right",fontVariantNumeric:"tabular-nums"}}>{fmtDur(duration)}</span>
              </div>
              <div style={{display:"flex",gap:10,marginTop:6,padding:"2px 2px"}}>
                <div style={{display:"flex",alignItems:"center",gap:6,flex:1}}>
                  <span style={{fontSize:11,color:"#8080b0",whiteSpace:"nowrap"}}>BPM</span>
                  <input type="number" min={20} max={300} value={exactBpm} onChange={e=>setExactBpm(e.target.value.replace(/[^0-9]/g,""))} placeholder="exact" style={{width:"100%",fontSize:12,padding:"4px 8px",background:"#0e0e16",border:"1px solid rgba(255,255,255,0.09)",borderRadius:6,color:"#d4d4d8",outline:"none"}}/>
                </div>
                <div style={{display:"flex",alignItems:"center",gap:6,flex:1}}>
                  <span style={{fontSize:11,color:"#8080b0",whiteSpace:"nowrap"}}>Key</span>
                  <input type="text" value={keyCenter} onChange={e=>setKeyCenter(e.target.value)} placeholder="e.g. D minor" style={{width:"100%",fontSize:12,padding:"4px 8px",background:"#0e0e16",border:"1px solid rgba(255,255,255,0.09)",borderRadius:6,color:"#d4d4d8",outline:"none"}}/>
                </div>
              </div>
            </div>

            {/* Generate button  top */}
            <button onClick={generate} disabled={!input.trim()} style={genBtn}>
              <Sparkles size={15}/> Generate Suno Prompt
            </button>

            {/* Selected instruments */}
            {selData.length>0&&(
              <div style={{...card(ACC+"44"),marginTop:"1rem"}}>
                <p style={sl}>Valgte instrumenter</p>
                <div style={{display:"flex",flexWrap:"wrap",gap:6,marginBottom:12}}>
                  {selData.map(i=>{const c=CAT_COLORS[i.cat]||{};return(
                    <span key={i.id} style={{display:"inline-flex",alignItems:"center",gap:5,fontSize:12,padding:"4px 10px 4px 8px",background:c.bg||"#1a1a2a",border:"1px solid "+(c.border||"#2a2a4a"),borderRadius:20,color:c.label||ACC}}>
                      <span style={{width:5,height:5,borderRadius:"50%",background:c.dot||ACC,flexShrink:0}}/>{i.dk}
                      <button onClick={()=>toggleInstr(i.id)} style={{border:"none",background:"none",cursor:"pointer",color:"#505068",padding:0,fontSize:14,lineHeight:1,marginLeft:2}}>×</button>
                    </span>
                  );})}
                </div>
                <div style={{display:"flex",gap:16,flexWrap:"wrap"}}>
                  {[["normal","Tillad andre"],["forbid_others","Forbyd andre"],["solo","Solo kun"]].map(([v,l])=>(
                    <label key={v} style={{fontSize:12,color:instrMode===v?"#d4d4d8":"#7070a0",display:"flex",alignItems:"center",gap:6,cursor:"pointer"}}>
                      <input type="radio" name="im" value={v} checked={instrMode===v} onChange={()=>{commitHistory();setInstrMode(v);}} style={{accentColor:ACC}}/>{l}
                    </label>
                  ))}
                  <label style={{fontSize:12,color:allowDrone?"#d4d4d8":"#7070a0",display:"flex",alignItems:"center",gap:6,cursor:"pointer"}}>
                    <input type="checkbox" checked={allowDrone} onChange={e=>{commitHistory();setAllowDrone(e.target.checked);}} style={{accentColor:ACC}}/>Tillad støttende drone
                  </label>
                </div>
              </div>
            )}

            {/* Performance styles */}
            {(()=>{
              const styleOptions=[...new Set(selData.flatMap(i=>i.styles||[]))];
              if(!styleOptions.length)return null;
              return(
                <div style={card()}>
                  <p style={sl}>Performance Style</p>
                  <p style={{fontSize:11,color:"#52526a",margin:"0 0 10px"}}>Valgfrie spilleteknikker</p>
                  <div style={{display:"flex",flexWrap:"wrap",gap:6}}>
                    {styleOptions.map(s=>{
                      const sel=selectedPerformanceStyles.includes(s);
                      return(
                        <button key={s} onClick={()=>{commitHistory();setSelectedPerformanceStyles(prev=>prev.includes(s)?prev.filter(x=>x!==s):[...prev,s]);}}
                          style={{fontSize:11,padding:"5px 12px",background:sel?"rgba(124,110,245,0.18)":"rgba(10,10,16,0.8)",border:"1px solid "+(sel?"rgba(124,110,245,0.55)":"rgba(255,255,255,0.07)"),borderRadius:20,color:sel?"#c4b5fd":"#7070a0",cursor:"pointer",transition:"all 0.15s",fontFamily:"inherit",fontWeight:sel?500:400}}
                          onMouseEnter={e=>{if(!sel){e.currentTarget.style.borderColor="rgba(255,255,255,0.18)";e.currentTarget.style.color="#c0c0d8";}}}
                          onMouseLeave={e=>{if(!sel){e.currentTarget.style.borderColor="rgba(255,255,255,0.07)";e.currentTarget.style.color="#7070a0";}}}>
                          {sel?" "+s:s}
                        </button>
                      );
                    })}
                  </div>
                  {selectedPerformanceStyles.length>0&&<button onClick={()=>{commitHistory();setSelectedPerformanceStyles([]);}} style={{marginTop:10,fontSize:10,padding:"3px 10px",border:"1px solid rgba(255,255,255,0.07)",borderRadius:12,background:"transparent",color:"#52526a",cursor:"pointer"}}>Ryd valg</button>}
                </div>
              );
            })()}

            {/* Character sliders */}
            <div style={card()}>
              <p style={sl}>Karakter</p>
              <div style={{display:"flex",flexDirection:"column",gap:"1.3rem"}}>
                {SLIDER_CFG.map(({key,left,right,color,Icon})=>(
                  <SunoSlider key={key} value={sliders[key]} onChange={v=>{commitHistory();setSliders(p=>({...p,[key]:v}));}} left={left} right={right} color={color} Icon={Icon}/>
                ))}
              </div>
            </div>

            {/* Presets */}
            <div style={card()}>
              <p style={sl}>Presets</p>
              <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(160px,1fr))",gap:8}}>
                {PRESETS.map((p,i)=>(
                  <div key={i} onClick={()=>loadPreset(p)}
                    style={{background:"rgba(13,13,20,0.9)",border:"1px solid rgba(255,255,255,0.08)",borderRadius:12,padding:"0.875rem 1rem",cursor:"pointer",transition:"all 0.2s"}}
                    onMouseEnter={e=>{e.currentTarget.style.borderColor="rgba(255,255,255,0.18)";e.currentTarget.style.background="rgba(255,255,255,0.04)";}}
                    onMouseLeave={e=>{e.currentTarget.style.borderColor="rgba(255,255,255,0.08)";e.currentTarget.style.background="rgba(13,13,20,0.9)";}}>
                    <div style={{display:"flex",alignItems:"center",gap:10}}>
                      <div style={{width:38,height:38,borderRadius:9,background:p.iconBg,border:"1px solid rgba(255,255,255,0.08)",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                        <p.Icon size={17} color={p.iconColor}/>
                      </div>
                      <div>
                        <p style={{margin:"0 0 2px",fontSize:12,fontWeight:500,color:"#f4f4f5"}}>{p.name}</p>
                        <p style={{margin:0,fontSize:10,color:"#71717a"}}>{p.tag}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {/*  INSTRUMENTS  */}
        {tab===1&&(
          <>
            <div style={card()}>
              <div style={{display:"flex",gap:8,marginBottom:12,flexWrap:"wrap"}}>
                <input value={instrSearch} onChange={e=>setInstrSearch(e.target.value)} placeholder="Søg instrument..." style={{...sel_,flex:1,minWidth:120}}/>
                {selectedInstruments.length>0&&<button onClick={()=>{commitHistory();setSelectedInstruments([]);}} style={{fontSize:11,padding:"8px 14px",border:"1px solid rgba(255,255,255,0.09)",borderRadius:8,background:"transparent",color:"#a1a1aa",cursor:"pointer"}}>Ryd alle</button>}
              </div>
              <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
                {CATS.map(c=>{const col=CAT_COLORS[c];const active=instrCat===c;return(
                  <button key={c} onClick={()=>setInstrCat(c)} style={{fontSize:11,padding:"5px 12px",border:"1px solid "+(active&&col?col.border:"rgba(255,255,255,0.07)"),borderRadius:20,background:active&&col?col.bg:"transparent",color:active&&col?col.label:"#a1a1aa",cursor:"pointer",transition:"all 0.15s"}}>{c}</button>
                );})}
              </div>
            </div>
            {(instrCat==="Alle"?CATS.slice(1):[instrCat]).map(cat=>{
              const items=filtered.filter(i=>i.cat===cat);
              if(!items.length)return null;
              const col=CAT_COLORS[cat]||{};
              return(
                <div key={cat} style={{...card(col.border),borderLeft:"2px solid "+(col.dot||ACC)}}>
                  <p style={{...sl,color:col.label||ACC}}>{cat}</p>
                  <div style={{display:"flex",flexDirection:"column",gap:3}}>
                    {items.map(instr=>{
                      const sel=selectedInstruments.includes(instr.id);
                      const exp=expandedInstr===instr.id;
                      const soloActive=instrMode==="solo"&&selectedInstruments.length===1&&selectedInstruments[0]===instr.id;
                      return(
                        <div key={instr.id} style={{border:"1px solid "+(sel?col.border||"#2a2a3a":"rgba(255,255,255,0.04)"),borderRadius:8,background:sel?col.bg||"#14141e":"transparent",overflow:"hidden",transition:"all 0.15s"}}>
                          <div style={{display:"flex",alignItems:"center",gap:10,padding:"9px 12px",cursor:"pointer"}} onClick={()=>toggleInstr(instr.id)}>
                            <div style={{width:14,height:14,borderRadius:3,border:"1.5px solid "+(sel?col.dot||ACC:"rgba(255,255,255,0.2)"),background:sel?col.dot||ACC:"transparent",flexShrink:0,display:"flex",alignItems:"center",justifyContent:"center"}}>
                              {sel&&<div style={{width:6,height:6,borderRadius:1,background:"#0a0a0c"}}/>}
                            </div>
                            <span style={{fontSize:13,color:sel?col.label||"#d4d4d8":"#8080a8",fontWeight:sel?500:400,flex:1}}>{instr.dk}</span>
                            <span style={{fontSize:10,color:"#505070",fontFamily:"monospace"}}>{instr.en.split(",")[0]}</span>
                            <button onClick={e=>{e.stopPropagation();if(soloActive){commitHistory();setInstrMode("normal");}else{soloInstr(instr.id);}}} style={{fontSize:10,padding:"2px 8px",border:"1px solid "+(soloActive?col.dot||ACC:col.border||"rgba(255,255,255,0.09)"),borderRadius:4,background:soloActive?col.dot||ACC:"transparent",color:soloActive?"#050506":col.label||"#a1a1aa",fontWeight:soloActive?700:400,cursor:"pointer",transition:"all 0.15s"}}>{soloActive?"Solo Active":"Set Solo"}</button>
                            <button onClick={e=>{e.stopPropagation();setExpandedInstr(exp?null:instr.id);}} style={{fontSize:10,padding:"2px 8px",border:"1px solid rgba(255,255,255,0.07)",borderRadius:4,background:"transparent",color:"#52526a",cursor:"pointer"}}>{exp?"":""}</button>
                          </div>
                          {exp&&(
                            <div style={{padding:"0 12px 12px",borderTop:"1px solid rgba(255,255,255,0.04)",display:"flex",flexDirection:"column",gap:5}}>
                              <p style={{fontSize:11,color:"#8080b0",margin:"8px 0 0"}}><span style={{color:"#52526a",fontWeight:500}}>Lyd · </span>{instr.char}</p>
                              <p style={{fontSize:11,color:"#486848",margin:0}}><span style={{color:"#52526a",fontWeight:500}}>Prompt · </span>{instr.good}</p>
                              <p style={{fontSize:11,color:"#784830",margin:0}}><span style={{color:"#52526a",fontWeight:500}}>Fejl · </span>{instr.errors}</p>
                              <p style={{fontSize:11,color:"#306868",margin:0,fontFamily:"monospace"}}>{instr.neg}</p>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </>
        )}

        {/*  STRUCTURE  */}
        {tab===2&&(
          <>
            <div style={card()}>
              <p style={sl}>Musikalske parametre</p>
              <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(150px,1fr))",gap:14}}>
                {[{label:"Vokal",val:vocal,set:setVocal,opts:["no vocals","solo voice","choir","spoken word","whispered vocals"]},{label:"Genre",val:genre,set:setGenre,opts:["ambient","drone","dark ambient","neo-classical","folk","nordic folk","shamanic","ritual","cinematic","minimalist","experimental","meditative","lo-fi","acoustic","electronic"]},{label:"Tempo",val:tempo,set:setTempo,opts:["very slow (40-60 BPM)","slow (60-80 BPM)","medium (80-110 BPM)","medium fast (110-130 BPM)","fast (130-160 BPM)","no tempo"]},{label:"Struktur",val:structure,set:setStructure,opts:["ambient","instrumental","full song","loop","underscore"]},{label:"Output type",val:outputType,set:setOutputType,opts:["kort prompt","detaljeret prompt","Suno Studio single instrument","loop","ambient bed","fuld sang"]}].map(({label,val,set,opts})=>(
                  <div key={label}>
                    <p style={{fontSize:11,color:"#8080b0",margin:"0 0 6px"}}>{label}</p>
                    <select value={val} onChange={e=>{commitHistory();set(e.target.value);}} style={sel_}>{opts.map(o=><option key={o} value={o}>{o}</option>)}</select>
                  </div>
                ))}
              </div>
            </div>
            <div style={card()}>
              <p style={sl}>Længde</p>
              <div style={{display:"flex",alignItems:"center",gap:16,marginBottom:6}}>
                <div style={{flex:1,position:"relative",height:3,background:"#1a1a24",borderRadius:2}}>
                  <div style={{position:"absolute",left:0,top:0,height:3,width:((duration-15)/(480-15)*100)+"%",background:ACC,borderRadius:2}}/>
                </div>
                <span style={{fontSize:22,fontWeight:300,color:"#f4f4f5",minWidth:55,textAlign:"right",fontVariantNumeric:"tabular-nums",letterSpacing:"-0.02em"}}>{fmtDur(duration)}</span>
              </div>
              <input type="range" min={15} max={480} step={15} value={duration} onChange={e=>{commitHistory();setDuration(+e.target.value);}} style={{width:"100%",marginBottom:12,accentColor:ACC}}/>
              <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
                {[[15,"15s"],[60,"1m"],[120,"2m"],[180,"3m"],[240,"4m"],[300,"5m"],[360,"6m"],[480,"8m"]].map(([v,l])=>(
                  <button key={v} onClick={()=>{commitHistory();setDuration(v);}} style={{fontSize:11,padding:"5px 13px",border:"1px solid "+(duration===v?ACC:"rgba(255,255,255,0.07)"),borderRadius:20,background:duration===v?ACC+"18":"transparent",color:duration===v?ACC:"#a1a1aa",cursor:"pointer",transition:"all 0.15s"}}>{l}</button>
                ))}
              </div>
            </div>
            <button onClick={generate} disabled={!input.trim()} style={genBtn}>
              <Sparkles size={15}/> Generate Suno Prompt
            </button>
          </>
        )}

        {/*  OUTPUT  */}
        {tab===3&&(
          <>
            {!result&&(
              <div style={{...card(),textAlign:"center",padding:"4rem 2rem"}}>
                <p style={{color:"#404060",fontSize:14,margin:"0 0 6px"}}>Ingen output endnu</p>
                <p style={{color:"#383858",fontSize:12,margin:0}}>Gå til Compose, beskriv din musik og tryk Generate</p>
              </div>
            )}
            {result&&(
              <>
                {result.warnings&&result.warnings.length>0&&(
                  <div style={{background:"#16120a",border:"1px solid #2e2400",borderRadius:10,padding:"12px 16px",marginBottom:"0.875rem"}}>
                    {result.warnings.map((w,i)=><p key={i} style={{margin:"2px 0",fontSize:12,color:"#806030"}}> {w}</p>)}
                  </div>
                )}
                {/* Save + Mode badge */}
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"0.875rem"}}>
                  <div style={{display:"flex",gap:6,alignItems:"center"}}>
                    {result.mode&&<span style={{fontSize:10,padding:"3px 10px",borderRadius:10,background:"rgba(124,110,245,0.15)",border:"1px solid rgba(124,110,245,0.3)",color:"#a78bfa",textTransform:"uppercase",letterSpacing:"0.08em"}}>{result.mode}</span>}
                    {result.sunoSettings&&<span style={{fontSize:10,color:"#5050a0"}}>{result.sunoSettings.mode}</span>}
                  </div>
                  <button onClick={savePromptAsTxt} style={{fontSize:10,padding:"6px 14px",borderRadius:6,border:"1px solid "+ACC+"55",background:ACC+"12",color:ACC,cursor:"pointer",letterSpacing:"0.07em",textTransform:"uppercase",fontWeight:500}}
                    onMouseEnter={e=>{e.currentTarget.style.background=ACC+"25";}}
                    onMouseLeave={e=>{e.currentTarget.style.background=ACC+"12";}}>
                     Save Prompt
                  </button>
                </div>

                {/* Suno Settings */}
                {result.sunoSettings&&(
                  <div style={{...card(ACC+"33"),borderLeft:"2px solid "+ACC,marginBottom:"0.875rem"}}>
                    <p style={{fontSize:10,fontWeight:700,letterSpacing:"0.1em",textTransform:"uppercase",color:ACC,margin:"0 0 14px"}}>Suno Settings</p>
                    {[
                      {key:"w",label:"Weirdness",value:result.sunoSettings.weirdness,color:"#c87a40",low:"Stabil",high:"Uforudsigelig",hint:"Lav = gentagelse · Høj = variation",reason:result.sunoSettings.weirdReason},
                      {key:"si",label:"Style Influence",value:result.sunoSettings.styleInfluence,color:ACC2,low:"Din prompt styrer",high:"Suno tager over",hint:"Lav = stram kontrol · Høj = Suno bidrager",reason:result.sunoSettings.styleReason},
                    ].map(({key,label,value,color,low,high,hint,reason})=>(
                      <div key={key} style={{marginBottom:16}}>
                        <div style={{display:"flex",justifyContent:"space-between",alignItems:"baseline",marginBottom:6}}>
                          <span style={{fontSize:12,color:"#a0a0b8",fontWeight:500}}>{label}</span>
                          <span style={{fontSize:24,fontWeight:200,color,fontVariantNumeric:"tabular-nums",lineHeight:1,letterSpacing:"-0.03em"}}>{value}</span>
                        </div>
                        <div style={{position:"relative",height:3,background:"#1a1a24",borderRadius:2,marginBottom:5}}>
                          <div style={{position:"absolute",left:0,top:0,height:3,width:value+"%",background:color,borderRadius:2,opacity:0.7}}/>
                          <div style={{position:"absolute",top:"50%",transform:"translate(-50%,-50%)",width:8,height:8,borderRadius:"50%",background:color,left:value+"%",boxShadow:"0 0 8px "+color+"88"}}/>
                        </div>
                        <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}>
                          <span style={{fontSize:10,color:"#6060a0"}}>{low}</span>
                          <span style={{fontSize:10,color:"#6060a0"}}>{high}</span>
                        </div>
                        <p style={{fontSize:11,color:"#606080",margin:"0 0 4px",fontStyle:"italic"}}>{hint}</p>
                        <p style={{fontSize:11,color:"#8080a8",margin:0,lineHeight:1.5,background:"rgba(10,10,16,0.8)",borderRadius:6,padding:"7px 10px",border:"1px solid rgba(255,255,255,0.05)"}}>{reason}</p>
                      </div>
                    ))}
                    <p style={{fontSize:10,color:"#505070",margin:0,fontStyle:"italic"}}>Anbefalinger  ikke garantier.</p>
                  </div>
                )}

                {/* Output sections */}
                {OUTPUT_SECTIONS.map(({key,label,text,color})=>(
                  <div key={key} style={{...card(),borderLeft:"2px solid "+color+"44",marginBottom:"0.75rem"}}>
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
                      <span style={{fontSize:10,fontWeight:600,letterSpacing:"0.1em",textTransform:"uppercase",color:color+"bb"}}>{label}</span>
                      <button onClick={()=>copyText(key,text)} style={{fontSize:10,padding:"4px 12px",borderRadius:6,border:"1px solid "+(copied[key]?color+"44":"rgba(255,255,255,0.09)"),background:copied[key]?color+"10":"transparent",color:copied[key]?color:"#a1a1aa",cursor:"pointer",letterSpacing:"0.06em",textTransform:"uppercase",transition:"all 0.15s"}}>
                        {copied[key]?"Copied ":"Copy"}
                      </button>
                    </div>
                    <pre style={{margin:0,fontSize:12,lineHeight:1.8,whiteSpace:"pre-wrap",wordBreak:"break-word",color:"#c0c0d0",fontFamily:"'SF Mono','Fira Mono',monospace"}}>{text}</pre>
                  </div>
                ))}

                {/* Reasoning */}
                {result.reasoning&&result.reasoning.length>0&&(
                  <div style={{background:"rgba(12,14,20,0.9)",border:"1px solid rgba(124,110,245,0.15)",borderRadius:10,padding:"12px 16px"}}>
                    <p style={{fontSize:10,color:ACC+"66",fontWeight:600,letterSpacing:"0.1em",textTransform:"uppercase",margin:"0 0 6px"}}>Forklaring</p>
                    {result.reasoning.map((r,i)=><p key={i} style={{margin:"2px 0",fontSize:12,color:"#606090"}}>{r}</p>)}
                  </div>
                )}
              </>
            )}
          </>
        )}

        {/*  KNOWLEDGE  */}
        {tab===4&&(
          <>
            <p style={{fontSize:12,color:"#7070a0",marginBottom:"1rem"}}>Klik på tags for at tilføje dem til din prompt. Klik igen for at fjerne.</p>
            {KNOWLEDGE_SECTIONS.map(({label,color,items})=>(
              <div key={label} style={{...card(),borderLeft:"2px solid "+color+"44",marginBottom:"0.75rem"}}>
                <p style={{fontSize:10,fontWeight:600,letterSpacing:"0.1em",textTransform:"uppercase",color:color+"88",margin:"0 0 12px"}}>{label}</p>
                <div style={{display:"flex",flexWrap:"wrap",gap:6}}>
                  {items.map(t=>{
                    const isSelected=selectedKnowledgeTags.includes(t);
                    const justAdded=addedTag===t;
                    return(
                      <button key={t} onClick={()=>addTagToInput(t)}
                        style={{fontSize:12,padding:"4px 11px",background:isSelected?"rgba(167,139,250,0.18)":"rgba(10,10,16,0.8)",border:"1px solid "+(isSelected?"rgba(167,139,250,0.6)":"rgba(255,255,255,0.06)"),borderRadius:20,color:isSelected?"#c4b5fd":"#7070a0",cursor:"pointer",transition:"all 0.15s",fontFamily:"inherit",fontWeight:isSelected?500:400}}
                        onMouseEnter={e=>{if(!isSelected){e.currentTarget.style.borderColor="rgba(255,255,255,0.18)";e.currentTarget.style.color="#c0c0d8";}}}
                        onMouseLeave={e=>{if(!isSelected){e.currentTarget.style.borderColor="rgba(255,255,255,0.06)";e.currentTarget.style.color="#7070a0";}}}>
                        {justAdded&&!isSelected?"removed":isSelected?" "+t:t}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </>
        )}

      </div>
    </div>
  );
}