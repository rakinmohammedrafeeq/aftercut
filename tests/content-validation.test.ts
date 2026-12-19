import { describe, expect, it } from "vitest";
import { validateReleaseKitFactuality, validateTextContent } from "@/lib/content-validation";
import type { CreativeBrief, ReleaseKit } from "@/lib/types";

const briefWithoutCreator: CreativeBrief = {
  contentType: "film",
  title: "Last Stop, Indiranagar",
  concept: "On the last bus in Bengaluru, a conductor finds a ticket dated tomorrow with his own name printed on it.",
  genre: "Mystery thriller",
  mood: "Dark and atmospheric",
  audience: "Independent cinema enthusiasts",
  language: "English",
  creator: "",
  releaseDate: "",
  instructions: "",
};

const briefWithCreator: CreativeBrief = {
  ...briefWithoutCreator,
  creator: "Priya Sharma",
  releaseDate: "March 2027",
};

const validKit: ReleaseKit = {
  youtubeTitles: [
    "Last Stop, Indiranagar | Mystery Short Film",
    "The Ticket That Knew Tomorrow",
    "Last Stop",
    "Indiranagar Night Bus Mystery",
    "Last Stop, Indiranagar (2027)",
  ],
  youtubeDescription: "On the last bus in Bengaluru, a conductor discovers a ticket that shouldn't exist. What would you do if you found this ticket?",
  hashtags: ["#ShortFilm", "#IndieFilm", "#Mystery", "#Bengaluru"],
  instagramCaption: "The last bus. The wrong ticket. What happens when time itself breaks?",
  shortFormConcept: {
    hook: "A ticket from tomorrow",
    concept: "Visual mystery build",
    visualSequence: "Close-up of ticket, conductor's face, empty bus",
    cta: "Watch the full film",
  },
  thumbnailConcept: {
    subject: "Close-up of a weathered bus ticket",
    composition: "Tight frame, shallow depth of field",
    lighting: "Sodium vapor street light glow",
    palette: "Deep blues and amber yellows",
    textOverlay: "",
  },
  thumbnailPrompt: "Cinematic close-up of a bus ticket with tomorrow's date",
  pinnedComment: "What would you do if you found this ticket? Share your thoughts below.",
};

describe("validateReleaseKitFactuality", () => {
  it("accepts valid kit with no creator provided", () => {
    const warnings = validateReleaseKitFactuality(validKit, briefWithoutCreator);
    expect(warnings).toEqual([]);
  });

  it("detects fabricated director attribution when no creator provided", () => {
    const kitWithFabrication = {
      ...validKit,
      youtubeDescription: "Directed by an independent team capturing the quiet exhaustion of night shift workers.",
    };
    const warnings = validateReleaseKitFactuality(kitWithFabrication, briefWithoutCreator);
    expect(warnings.length).toBeGreaterThan(0);
    expect(warnings[0]?.field).toBe("youtubeDescription");
    expect(warnings[0]?.issue).toContain("credit attribution");
  });

  it("detects 'link in bio' claim without supporting information", () => {
    const kitWithLinkClaim = {
      ...validKit,
      instagramCaption: "The last bus. The wrong ticket. Link in bio to watch the full short film.",
    };
    const warnings = validateReleaseKitFactuality(kitWithLinkClaim, briefWithoutCreator);
    expect(warnings.length).toBeGreaterThan(0);
    expect(warnings.some(w => w.issue.includes("link"))).toBe(true);
  });

  it("detects 'out now' availability claim", () => {
    const kitWithAvailability = {
      ...validKit,
      youtubeDescription: "Last Stop, Indiranagar is out now. Watch the mystery unfold.",
    };
    const warnings = validateReleaseKitFactuality(kitWithAvailability, briefWithoutCreator);
    expect(warnings.length).toBeGreaterThan(0);
    expect(warnings.some(w => w.issue.includes("availability"))).toBe(true);
  });

  it("detects 'streaming on' platform claims", () => {
    const kitWithPlatform = {
      ...validKit,
      youtubeDescription: "Now streaming on Netflix. A mystery thriller set in Bengaluru.",
    };
    const warnings = validateReleaseKitFactuality(kitWithPlatform, briefWithoutCreator);
    expect(warnings.length).toBeGreaterThan(0);
  });

  it("allows legitimate credits when creator is provided", () => {
    const kitWithCredits = {
      ...validKit,
      youtubeDescription: "Directed by Priya Sharma. Coming March 2027. A mystery thriller set in Bengaluru's night buses.",
    };
    const warnings = validateReleaseKitFactuality(kitWithCredits, briefWithCreator);
    // Should not flag "Directed by" when creator is explicitly provided
    expect(warnings.length).toBe(0);
  });

  it("allows hypothetical storytelling without claims", () => {
    const kitWithStory = {
      ...validKit,
      instagramCaption: "What if the bus never stops? What if the ticket is a warning? What if tomorrow comes tonight?",
    };
    const warnings = validateReleaseKitFactuality(kitWithStory, briefWithoutCreator);
    expect(warnings).toEqual([]);
  });
});

describe("validateTextContent", () => {
  it("detects 'created by' in caption when no creator provided", () => {
    const text = "Created by emerging filmmakers exploring time and fate.";
    const warnings = validateTextContent(text, "instagramCaption", briefWithoutCreator);
    expect(warnings.length).toBeGreaterThan(0);
    expect(warnings[0]?.issue).toContain("credit attribution");
  });

  it("detects 'watch now' availability claim", () => {
    const text = "Watch now on our channel. The mystery begins tonight.";
    const warnings = validateTextContent(text, "youtubeDescription", briefWithoutCreator);
    expect(warnings.length).toBeGreaterThan(0);
    expect(warnings.some(w => w.issue.includes("availability"))).toBe(true);
  });

  it("allows fact-neutral CTAs", () => {
    const neutralCTAs = [
      "What would you do in his place?",
      "Share your interpretation below.",
      "Subscribe for more independent cinema.",
      "Which moment stayed with you?",
    ];

    for (const text of neutralCTAs) {
      const warnings = validateTextContent(text, "pinnedComment", briefWithoutCreator);
      expect(warnings).toEqual([]);
    }
  });

  it("preserves Unicode and multilingual content", () => {
    const text = "ಬೆಂಗಳೂರಿನ ರಾತ್ರಿಯ ಬಸ್‌ನಲ್ಲಿ ಒಂದು ರಹಸ್ಯ. What happens when time breaks?";
    const warnings = validateTextContent(text, "youtubeDescription", briefWithoutCreator);
    expect(warnings).toEqual([]);
  });

  it("flags unsupported third-party platform claims without rejecting YouTube context", () => {
    expect(
      validateTextContent("Premiering on Netflix this Friday.", "youtubeDescription", briefWithoutCreator).length
    ).toBeGreaterThan(0);
    expect(
      validateTextContent("Listen on Spotify.", "instagramCaption", briefWithoutCreator).length
    ).toBeGreaterThan(0);
    expect(
      validateTextContent("Subscribe here on YouTube for upcoming releases.", "youtubeDescription", briefWithoutCreator)
    ).toEqual([]);
  });
});
