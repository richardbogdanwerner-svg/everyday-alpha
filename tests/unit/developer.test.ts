import { describe, expect, it } from "vitest";
import {
  convertBase,
  csvToJson,
  decodeBase64,
  decodeUrlComponent,
  encodeBase64,
  encodeUrlComponent,
  formatJson,
  formatXml,
  generateUuids,
  jsonToCsv,
  minifyJson,
  minifyXml,
  parseCsv,
  parseTimestampInput,
  parseUrl,
  runRegex,
} from "@/modules/developer-tools/logic";

describe("JSON tools", () => {
  it("formats valid JSON with two spaces", () => {
    const result = formatJson('{"a":1}');
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.output).toBe('{\n  "a": 1\n}');
  });

  it("returns a clear error for invalid JSON", () => {
    const result = formatJson("{oops}");
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain("Invalid JSON");
  });

  it("minifies JSON", () => {
    const result = minifyJson('{ "a": [1, 2] }');
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.output).toBe('{"a":[1,2]}');
  });
});

describe("Base64", () => {
  it("round-trips unicode text including emoji", () => {
    const input = "Hello, 世界 👋";
    expect(decodeBase64(encodeBase64(input))).toBe(input);
  });

  it("rejects invalid base64", () => {
    expect(() => decodeBase64("not base64!!")).toThrow();
  });
});

describe("URL encoding", () => {
  it("encodes component values", () => {
    expect(encodeUrlComponent("a b&c")).toBe("a%20b%26c");
  });

  it("decodes values and rejects broken sequences", () => {
    expect(decodeUrlComponent("a%20b")).toBe("a b");
    expect(() => decodeUrlComponent("%2")).toThrow();
  });
});

describe("regex tester", () => {
  it("returns matches and groups", () => {
    const result = runRegex("(\\d+)", "g", "a1 b22");
    expect(result.matches).toHaveLength(2);
    expect(result.matches[0]?.value).toBe("1");
    expect(result.matches[1]?.groups[0]).toBe("22");
  });

  it("stops at the match limit", () => {
    const result = runRegex("a", "g", "aaaa", 2);
    expect(result.matches).toHaveLength(2);
    expect(result.truncated).toBe(true);
  });
});

describe("uuid generator", () => {
  it("creates unique v4 UUIDs", () => {
    const ids = generateUuids(50);
    expect(ids).toHaveLength(50);
    expect(new Set(ids).size).toBe(50);
    expect(ids[0]).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
  });
});

describe("timestamp parser", () => {
  it("parses ISO dates and unix seconds", () => {
    expect(parseTimestampInput("2026-01-01T00:00:00Z")?.toISOString()).toBe("2026-01-01T00:00:00.000Z");
    expect(parseTimestampInput("1767225600")?.toISOString()).toBe("2026-01-01T00:00:00.000Z");
  });

  it("rejects nonsense", () => {
    expect(parseTimestampInput("yesterday")).toBeNull();
  });
});

describe("XML tools", () => {
  it("indents nested tags", () => {
    const output = formatXml("<a><b>text</b><c/></a>");
    expect(output).toBe("<a>\n  <b>text</b>\n  <c/>\n</a>");
  });

  it("keeps text on the line of its own tag", () => {
    expect(formatXml("<name>Ana</name>")).toBe("<name>Ana</name>");
    expect(formatXml("<root><item id=\"1\">One</item></root>")).toBe("<root>\n  <item id=\"1\">One</item>\n</root>");
  });

  it("reports a mismatched closing tag", () => {
    expect(() => formatXml("<a><b></a>")).toThrow(/Mismatched closing tag/);
  });

  it("reports an unclosed tag", () => {
    expect(() => formatXml("<a><b></b>")).toThrow(/Unclosed tag <a>/);
  });

  it("minifies and rejects empty input", () => {
    expect(minifyXml("<a>\n  <b/>\n</a>")).toBe("<a><b/></a>");
    expect(() => minifyXml("   ")).toThrow(/Input is empty/);
  });

  it("keeps text content unchanged when it minifies", () => {
    expect(minifyXml("<a>hello  world</a>")).toBe("<a>hello  world</a>");
  });
});

describe("CSV to JSON", () => {
  it("parses quoted values with separators inside", () => {
    const rows = parseCsv('name,city\n"Ruiz, Ana",Lisbon');
    expect(rows).toEqual([
      ["name", "city"],
      ["Ruiz, Ana", "Lisbon"],
    ]);
  });

  it("detects semicolons and escaped quotes", () => {
    const rows = parseCsv('a;b\n"say ""hi""";2');
    expect(rows[1]).toEqual(['say "hi"', "2"]);
  });

  it("builds objects from the header row", () => {
    const result = csvToJson("name,role\nAna,Designer", { header: true });
    expect(result.ok).toBe(true);
    if (result.ok) expect(JSON.parse(result.output)).toEqual([{ name: "Ana", role: "Designer" }]);
  });

  it("builds arrays when the header is off", () => {
    const result = csvToJson("Ana,Designer\nBen,Developer", { header: false });
    if (result.ok) expect(JSON.parse(result.output)[1]).toEqual(["Ben", "Developer"]);
    else throw new Error(result.error);
  });

  it("stops on a row with the wrong number of values", () => {
    const result = csvToJson("name,role\nAna", { header: true });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toMatch(/Row 2 has 1 value but the header has 2/);
  });
});

describe("JSON to CSV", () => {
  it("uses every key and quotes values with commas", () => {
    const result = jsonToCsv('[{"name":"Ana","note":"a,b"},{"name":"Bo","city":"Berlin"}]');
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.output).toBe('name,note,city\nAna,"a,b",\nBo,,Berlin');
      expect(result.rows).toBe(2);
    }
  });

  it("supports arrays of arrays and other separators", () => {
    const result = jsonToCsv("[[1,2],[3,4]]", ";");
    if (result.ok) expect(result.output).toBe("1;2\n3;4");
    else throw new Error(result.error);
  });

  it("rejects text that is not an array", () => {
    const result = jsonToCsv('{"a":1}');
    expect(result.ok).toBe(false);
  });

  it("returns an error instead of throwing when rows have mixed shapes", () => {
    const result = jsonToCsv('[[1,2],{"a":3}]');
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toMatch(/Row 2 is not an array/);
  });
});

describe("number base converter", () => {
  it("converts between bases exactly", () => {
    expect(convertBase("255", 10, 16)).toBe("ff");
    expect(convertBase("ff", 16, 2)).toBe("11111111");
    expect(convertBase("0b1010", 2, 10)).toBe("10");
    expect(convertBase("-8", 10, 2)).toBe("-1000");
  });

  it("keeps very large numbers exact", () => {
    expect(convertBase("9007199254740993", 10, 10)).toBe("9007199254740993");
  });

  it("rejects digits that do not belong to the base", () => {
    expect(() => convertBase("102", 2, 10)).toThrow(/not a valid base 2/);
    expect(() => convertBase("0x1f", 10, 2)).toThrow(/prefix does not match/);
  });

  it("gives a clear error for a bare prefix", () => {
    expect(() => convertBase("0x", 16, 10)).toThrow(/not a valid base 16/);
  });
});

describe("URL parser", () => {
  it("splits a URL into parts and query parameters", () => {
    const result = parseUrl("https://everyday.app/tools?plan=pro&ref=docs#pricing");
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.url.protocol).toBe("https");
      expect(result.url.hostname).toBe("everyday.app");
      expect(result.url.pathname).toBe("/tools");
      expect(result.url.hash).toBe("#pricing");
      expect(result.url.params).toEqual([
        { key: "plan", value: "pro" },
        { key: "ref", value: "docs" },
      ]);
    }
  });

  it("fills in https for a short link", () => {
    const result = parseUrl("example.com/path");
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.assumedScheme).toBe(true);
      expect(result.url.hostname).toBe("example.com");
    }
  });

  it("hides a password and rejects empty input", () => {
    const result = parseUrl("https://user:secret@example.com/");
    if (result.ok) {
      expect(result.url.hasPassword).toBe(true);
      expect(JSON.stringify(result.url)).not.toContain("secret");
    } else throw new Error(result.error);
    expect(parseUrl("   ").ok).toBe(false);
  });
});
