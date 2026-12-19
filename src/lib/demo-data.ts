import type { CreativeBrief, CreativeDirection, ReleaseKit } from "./types";

export interface DemoProject {
  key: "frequency-404" | "midnight-letters";
  label: string;
  subtitle: string;
  brief: CreativeBrief;
  directions: CreativeDirection[];
  defaultDirectionId: string;
  releaseKit: ReleaseKit;
}

export const DEMO_PROJECTS: Record<DemoProject["key"], DemoProject> = {
  "frequency-404": {
    key: "frequency-404",
    label: "Frequency 404",
    subtitle: "Short film · Sci-fi thriller",
    brief: {
      contentType: "film",
      title: "Frequency 404",
      concept:
        "A lonely artist discovers a mysterious radio signal in Bengaluru that appears to predict events before they happen.",
      genre: "Science fiction thriller",
      mood: "Dark, mysterious and cinematic",
      audience: "Fans of grounded sci-fi shorts, late-night mystery cinema, and independent Indian filmmaking.",
      language: "English",
      creator: "",
      releaseDate: "",
      instructions: "Keep the tone restrained and atmospheric. Let the radio static and Bengaluru setting feel tactile.",
    },
    directions: [
      {
        id: "dir-1",
        name: "Found Transmission",
        strategy:
          "Frame the film like an uncovered anomaly rather than a traditional trailer pitch. Lean into the eerie plausibility of tuning into a dead frequency in the middle of the night.",
        sampleTitle: "Frequency 404 — The Radio Signal That Called Tomorrow",
        audienceHook: "What would you do if your old FM dial started reading tomorrow's headlines?",
        tone: "Low-voiced, enigmatic, nocturnal",
        visualDirection:
          "Macro shots of dusty analog dials, rain-streaked window glass, and sodium-vapor street reflections across Bengaluru.",
        thumbnailConcept:
          "Close-up of a weathered analog radio dial glowing burnt amber inside a pitch-black room, with a single blurred silhouette reflected in the glass.",
        whyItFits:
          "Grounded mystery hooks science-fiction viewers immediately without revealing plot twists or leaning on loud thriller clichés.",
      },
      {
        id: "dir-2",
        name: "Solitude & Static",
        strategy:
          "Lead with the protagonist's isolation rather than the sci-fi mechanism. Position the signal as an emotional mirror for an artist trying to feel heard in a sprawling city.",
        sampleTitle: "Listening to a City That Isn't Awake Yet | Frequency 404",
        audienceHook: "Some nights, the only thing answering back is the static.",
        tone: "Intimate, melancholic, reflective",
        visualDirection:
          "Soft tungsten desk lamps, cramped apartment studio frames, lingering wide shots of empty Bengaluru overpasses at 3 AM.",
        thumbnailConcept:
          "Back-view silhouette of an artist wearing headphones by a rain-fogged apartment window, warm lamp behind them and cool indigo city outside.",
        whyItFits:
          "Gives the short emotional weight so audiences connect with the human core before the speculative premise unfolds.",
      },
      {
        id: "dir-3",
        name: "Neon Noir Bengaluru",
        strategy:
          "Highlight the distinct urban setting and neo-noir craft. Sell the film to cinephiles looking for bold, visually composed independent sci-fi from India.",
        sampleTitle: "Frequency 404 | Sci-Fi Thriller Short Film Set in Bengaluru",
        audienceHook: "A dark sci-fi mystery built from monsoon rain, analog dials, and late-night Bengaluru.",
        tone: "Confident, sharp, cinephile-oriented",
        visualDirection:
          "High-contrast shadows, wet asphalt reflections, anamorphic-feeling framing, deep charcoal blacks with amber and teal edge light.",
        thumbnailConcept:
          "Moody widescreen frame of a rooftop antenna silhouetted against low monsoon clouds over glowing amber city lights.",
        whyItFits:
          "Sets the film apart in crowded YouTube feeds by foregrounding its specific geography and visual craftsmanship.",
      },
    ],
    defaultDirectionId: "dir-1",
    releaseKit: {
      youtubeTitles: [
        "Frequency 404 — The Radio Signal That Called Tomorrow",
        "He Found a Dead Frequency in Bengaluru. It Knew What Happens Next.",
        "Frequency 404 | Atmospheric Sci-Fi Thriller Short Film",
        "404 MHz: A Signal From Three Hours Ahead (Short Film)",
        "What If Your Radio Started Predicting the Night? | Frequency 404",
      ],
      youtubeDescription:
        "Between stations, there's supposed to be nothing but static.\n\nIn Frequency 404, a lonely artist living in Bengaluru stumbles across an unlisted radio frequency that begins broadcasting events before they happen. What starts as late-night curiosity slowly turns into an unsettling question: if you hear tomorrow coming, can you actually change it?\n\nWatch with headphones for the sound design, and share your theory in the comments after the credits roll.\n\n—\nShort Film · Science Fiction Thriller\nSet in Bengaluru",
      hashtags: [
        "#Frequency404",
        "#SciFiShortFilm",
        "#ShortFilm",
        "#IndieCinema",
        "#BengaluruFilm",
        "#MysteryThriller",
        "#AnalogSciFi",
        "#CinematicShort",
        "#IndependentFilm",
        "#LateNightCinema",
      ],
      instagramCaption:
        "3:14 AM. One dead frequency. A voice that knows tomorrow before the city wakes up.\n\nFrequency 404 is a grounded sci-fi thriller short set in Bengaluru — built on analog static, rain on glass, and the quiet paranoia of listening too closely.\n\nFull short film now playing. Wear headphones.",
      shortFormConcept: {
        hook: "Open on 2 seconds of raw analog radio static cutting abruptly into silence, followed by a single glowing frequency needle moving past 404.",
        concept:
          "A 22-second teaser structured like an intercepted late-night broadcast. Minimal text, heavy sound design, ending on an unanswered visual.",
        visualSequence:
          "0–3s: Extreme close-up of radio dial twitching under amber tungsten light.\n3–8s: Rain sliding down a high-rise Bengaluru window overlooking empty sodium-lit streets.\n8–15s: Quick rhythmic cuts — artist's eyes widening, notebook filling with timestamps, headphones pressed closer.\n15–20s: Power flickers out; only the amber dial remains lit.\n20–22s: Hard cut to black with subtle title card: FREQUENCY 404.",
        cta: "Watch the full short film — link in bio.",
      },
      thumbnailConcept: {
        subject: "A vintage analog radio dial slightly off-axis, illuminated from within while a shadowed silhouette listens in the blurred background.",
        composition: "Rule-of-thirds widescreen framing with heavy negative space on the left for optional minimal title text.",
        lighting: "Low-key directional tungsten amber glow emanating from the dial against deep charcoal room shadows.",
        palette: "Obsidian black (#0D0D0C), warm tungsten amber (#E06D3B), dusty brass, muted slate blue rain reflections.",
        textOverlay: "404",
      },
      thumbnailPrompt:
        "Cinematic 16:9 film still of a weathered vintage analog radio sitting on a dark wooden desk at night, glowing warm burnt-amber frequency dial in sharp macro focus, shallow depth of field showing a lonely artist's silhouette listening with headphones in the dark blurred background, rain-streaked window reflecting distant cool indigo Bengaluru city lights, 35mm film grain, anamorphic lens flare subtlety, moody low-key neo-noir lighting, obsidian blacks and warm tungsten amber palette, clean negative space on left side, photorealistic independent cinema aesthetic, no text or watermarks.",
      pinnedComment:
        "If you tuned into a frequency that predicted what happens in the next three hours — would you keep listening, or turn the radio off? Curious where everyone landed after that final scene.",
    },
  },
  "midnight-letters": {
    key: "midnight-letters",
    label: "Midnight Letters",
    subtitle: "Music · Indie pop",
    brief: {
      contentType: "music",
      title: "Midnight Letters",
      concept:
        "An independent song about memories, distance and leaving someone behind.",
      genre: "Indie pop",
      mood: "Nostalgic and emotional",
      audience: "Late-night listeners who gravitate toward honest, stripped-back indie pop and emotional storytelling.",
      language: "English",
      creator: "",
      releaseDate: "",
      instructions: "Keep the voice warm, vulnerable, and unpolished — never overly commercial.",
    },
    directions: [
      {
        id: "dir-1",
        name: "Unsent Archive",
        strategy:
          "Position the song as a collection of letters written after someone has already packed their bags. Make the release feel tactile, personal, and quiet.",
        sampleTitle: "Midnight Letters (for the things we never sent)",
        audienceHook: "The hardest goodbyes are the ones you only write down at midnight.",
        tone: "Intimate, unguarded, poetic",
        visualDirection:
          "Handwritten ink on cream paper, creased envelopes, soft window shadows, gently blurred 16mm-style motion.",
        thumbnailConcept:
          "Overhead still life of folded ivory envelopes resting on a dark walnut table lit by a single warm desk lamp.",
        whyItFits:
          "Mirrors the vulnerability of the title directly and gives listeners an immediate emotional entry point.",
      },
      {
        id: "dir-2",
        name: "Window Seat Nostalgia",
        strategy:
          "Lean into the feeling of motion and physical distance — late trains, highway exits, and looking back at a place you used to call home.",
        sampleTitle: "Midnight Letters — a late-night indie pop song about leaving",
        audienceHook: "Queue this for the ride after you've already said goodbye.",
        tone: "Widescreen, wistful, reflective",
        visualDirection:
          "Passing streetlights through scratched train glass, cool blue dusk fading into warm amber station platforms.",
        thumbnailConcept:
          "Slightly blurred night view from a car window with passing amber streetlamps smearing into soft golden streaks.",
        whyItFits:
          "Indie pop fans strongly associate tracks with specific listening moods and moments like late-night commutes.",
      },
      {
        id: "dir-3",
        name: "Room Tone Session",
        strategy:
          "Emphasize raw musicianship and simplicity. Strip away heavy campaign polish so the lyrics and vocal warmth stand front and center.",
        sampleTitle: "Midnight Letters | Official Audio (Indie Pop)",
        audienceHook: "No big gloss — just memories, distance, and a melody that stays with you.",
        tone: "Honest, grounded, understated",
        visualDirection:
          "Warm bedroom studio corners, coiled guitar cables, muted analog grain, stillness and natural shadow.",
        thumbnailConcept:
          "Quiet side-angle shot of an acoustic guitar resting beside an unlit candle and an open notebook in warm low light.",
        whyItFits:
          "Builds trust with independent music listeners who value authenticity over high-gloss promo.",
      },
    ],
    defaultDirectionId: "dir-1",
    releaseKit: {
      youtubeTitles: [
        "Midnight Letters (for the things we never sent)",
        "Midnight Letters | An Indie Pop Song About Leaving & Distance",
        "Some Goodbyes Only Happen on Paper — Midnight Letters",
        "Midnight Letters (Official Release) — Late-Night Indie Pop",
        "When You Leave Someone Behind | Midnight Letters",
      ],
      youtubeDescription:
        "Written for the quiet hours when memories feel louder than the room.\n\nMidnight Letters is an independent pop song about distance, things left unsaid, and the slow process of leaving someone behind while still carrying what they meant to you.\n\nIf this song finds you at the right hour, let me know which line stayed with you in the comments.\n\n—\nGenre: Indie Pop",
      hashtags: [
        "#MidnightLetters",
        "#IndiePop",
        "#IndependentMusic",
        "#LateNightMusic",
        "#NewIndieMusic",
        "#EmotionalSongs",
        "#BedroomPop",
        "#SadIndie",
        "#Songwriting",
        "#NostalgicVibes",
      ],
      instagramCaption:
        "Some letters aren't meant to be mailed — they're just meant to get the weight off your chest.\n\nMidnight Letters is out now. Best played loud enough to miss something, quiet enough not to wake anyone up.",
      shortFormConcept: {
        hook: "Open on the chorus lyric fading in softly over footage of an envelope being folded shut beside a ticking wall clock.",
        concept:
          "A 20-second vertical visual loop built around quiet nostalgia and a single poignant lyric line on screen.",
        visualSequence:
          "0–4s: Close-up of a pen pausing on cream stationery under warm desk light.\n4–10s: Passing amber streetlights filmed through a slightly fogged car window.\n10–16s: Handwritten envelope slipped into a coat pocket at dusk.\n16–20s: Soft fade into grain with track title: Midnight Letters.",
        cta: "Listen to the full song — out now.",
      },
      thumbnailConcept: {
        subject: "A stack of slightly creased cream envelopes tied with thin twine beside a fountain pen on dark timber.",
        composition: "Centered editorial still life with generous dark breathing room along the outer frame edges.",
        lighting: "Soft directional bedside lamp casting long, gentle evening shadows across the paper grain.",
        palette: "Deep charcoal brown, warm ivory paper (#F3EFE6), subtle burnt amber lamp glow (#E06D3B), muted ash.",
        textOverlay: "MIDNIGHT LETTERS",
      },
      thumbnailPrompt:
        "Editorial indie album visual, 16:9 widescreen still life of three folded warm ivory paper envelopes tied gently with dark thread beside a brass pen on a weathered dark charcoal wood desk, lit from the side by a single soft warm amber lamp, long delicate shadows, subtle dust motes in the air, authentic 35mm analog film grain, deeply nostalgic and quiet late-night atmosphere, restrained palette of warm ivory, deep espresso black, and muted burnt orange glow, minimalist composition, no text or logos.",
      pinnedComment:
        "Be honest — is there a letter or message you wrote for someone that you never actually sent? Thank you for spending a few quiet minutes with this one.",
    },
  },
};

export function getDemoList(): DemoProject[] {
  return [DEMO_PROJECTS["frequency-404"], DEMO_PROJECTS["midnight-letters"]];
}
