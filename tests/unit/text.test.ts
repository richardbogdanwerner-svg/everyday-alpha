import { describe, expect, it } from "vitest";
import {
  cleanText,
  convertCase,
  countText,
  countSyllables,
  findAndReplace,
  formatText,
  generateLoremIpsum,
  readability,
  removeDuplicateLines,
  removeLineBreaks,
  slugify,
  wordFrequency,
} from "@/modules/text-tools/logic";

describe("countText", () => {
  it("counts words, sentences and unique words", () => {
    const stats = countText("Hello world. Hello there!");
    expect(stats.words).toBe(4);
    expect(stats.sentences).toBe(2);
    expect(stats.uniqueWords).toBe(3);
  });

  it("handles empty input and whitespace-only input", () => {
    expect(countText("").words).toBe(0);
    expect(countText("   ").words).toBe(0);
    expect(countText("   ").charactersNoSpaces).toBe(0);
  });

  it("counts unicode characters correctly", () => {
    expect(countText("😀").characters).toBe(1);
  });
});

describe("convertCase", () => {
  it("converts to camelCase and snake_case", () => {
    expect(convertCase("hello world", "camel")).toBe("helloWorld");
    expect(convertCase("hello world", "snake")).toBe("hello_world");
  });

  it("converts to upper and lower case", () => {
    expect(convertCase("MiXeD", "upper")).toBe("MIXED");
    expect(convertCase("MiXeD", "lower")).toBe("mixed");
  });
});

describe("removeDuplicateLines", () => {
  it("keeps the first occurrence and reports removed count", () => {
    const result = removeDuplicateLines("a\nb\na\n", { caseSensitive: true, trim: true });
    expect(result.text).toBe("a\nb\n");
    expect(result.removed).toBe(1);
    expect(result.kept).toBe(3);
  });

  it("can ignore letter case", () => {
    const result = removeDuplicateLines("Apple\napple", { caseSensitive: false, trim: true });
    expect(result.kept).toBe(1);
  });
});

describe("formatText", () => {
  it("sorts lines ascending and removes empty lines", () => {
    const output = formatText("b\n\na\nc", {
      trimLines: true,
      removeEmptyLines: true,
      sort: "asc",
      reverse: false,
    });
    expect(output).toBe("a\nb\nc");
  });
});

describe("cleanText", () => {
  it("removes HTML tags and collapses spaces", () => {
    const output = cleanText("<p>Hello   world</p>", {
      stripHtml: true,
      collapseSpaces: true,
      trimLines: true,
      removeEmptyLines: true,
    });
    expect(output).not.toContain("<p>");
    expect(output).toContain("Hello");
  });
});

describe("generateLoremIpsum", () => {
  it("generates the requested number of paragraphs", () => {
    const output = generateLoremIpsum(3, 2, true);
    expect(output.split(/\n\s*\n/).length).toBe(3);
    expect(output.startsWith("Lorem ipsum")).toBe(true);
  });
});

describe("slugify", () => {
  it("builds a lowercase hyphen slug", () => {
    expect(slugify("Hello World!")).toBe("hello-world");
    expect(slugify("  Leading and trailing  ")).toBe("leading-and-trailing");
  });

  it("folds accents and drops apostrophes", () => {
    expect(slugify("Café au lait")).toBe("cafe-au-lait");
    expect(slugify("Don't stop & go")).toBe("dont-stop-and-go");
  });

  it("supports underscores and a length limit", () => {
    expect(slugify("Hello World", { separator: "_" })).toBe("hello_world");
    const limited = slugify("one two three four five", { maxLength: 9 });
    expect(limited.length).toBeLessThanOrEqual(9);
    expect(limited).toBe("one-two");
  });

  it("returns an empty string when there is nothing usable", () => {
    expect(slugify("!!! ???")).toBe("");
  });
});

describe("findAndReplace", () => {
  it("replaces every match and counts them", () => {
    const result = findAndReplace("Ann met Ann and ann", "Ann", "Bo", { caseSensitive: false, regex: false, wholeWord: false });
    expect(result.output).toBe("Bo met Bo and Bo");
    expect(result.count).toBe(3);
  });

  it("respects case and whole words", () => {
    const exact = findAndReplace("cat cats Cat", "cat", "dog", { caseSensitive: true, regex: false, wholeWord: true });
    expect(exact.output).toBe("dog cats Cat");
    expect(exact.count).toBe(1);
  });

  it("supports regular expressions and capture groups", () => {
    const result = findAndReplace("2026-01-31", "(\\d{4})-(\\d{2})-(\\d{2})", "$3/$2/$1", { caseSensitive: true, regex: true, wholeWord: false });
    expect(result.output).toBe("31/01/2026");
    expect(result.count).toBe(1);
  });

  it("throws a clear error for an invalid pattern", () => {
    expect(() => findAndReplace("text", "(", "x", { caseSensitive: true, regex: true, wholeWord: false })).toThrow(/Invalid regular expression/);
  });
});

describe("readability", () => {
  it("counts syllables with a vowel-group rule", () => {
    expect(countSyllables("cat")).toBe(1);
    expect(countSyllables("banana")).toBe(3);
    expect(countSyllables("!!!")).toBe(0);
  });

  it("returns zeros for empty input", () => {
    const stats = readability("");
    expect(stats.words).toBe(0);
    expect(stats.readingEase).toBe(0);
  });

  it("scores a simple text as easy to read", () => {
    const stats = readability("The cat sat. The dog ran. We had fun.");
    expect(stats.words).toBe(9);
    expect(stats.sentences).toBe(3);
    expect(stats.readingEase).toBeGreaterThan(80);
    expect(stats.gradeLevel).toBeLessThan(6);
  });
});

describe("wordFrequency", () => {
  it("sorts words by count and reports shares", () => {
    const entries = wordFrequency("tool tool text", { ignoreCase: true, minLength: 1 });
    expect(entries[0]).toMatchObject({ word: "tool", count: 2 });
    expect(entries[0]?.share).toBeCloseTo(2 / 3, 5);
    expect(entries.map((entry) => entry.word)).toEqual(["tool", "text"]);
  });

  it("can ignore common words and short words", () => {
    const entries = wordFrequency("the cat and the dog", { ignoreStopWords: true, minLength: 3 });
    expect(entries.map((entry) => entry.word)).toEqual(["cat", "dog"]);
    const noShort = wordFrequency("a ab abc", { minLength: 3 });
    expect(noShort.map((entry) => entry.word)).toEqual(["abc"]);
  });
});

describe("removeLineBreaks", () => {
  const input = "first line\nsecond line\n\nnew paragraph\nstill same";

  it("joins everything into one paragraph", () => {
    expect(removeLineBreaks(input, { mode: "single", collapseSpaces: true })).toBe(
      "first line second line new paragraph still same",
    );
  });

  it("keeps paragraph breaks", () => {
    expect(removeLineBreaks(input, { mode: "paragraphs", collapseSpaces: true })).toBe(
      "first line second line\n\nnew paragraph still same",
    );
  });
});
