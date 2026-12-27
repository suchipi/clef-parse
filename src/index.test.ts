import { test, expect } from "vitest";
import {
  parseArgv,
  Path,
  arrayOfStrings,
  arrayOfPaths,
  arrayOfNumbers,
  arrayOfBooleans,
} from "./index";

test("basic test", () => {
  const result = parseArgv(["-v", "--some-flag", "52", "potato", "--", "--hi"]);

  expect(result).toMatchInlineSnapshot(`
    {
      "metadata": {
        "guesses": {
          "someFlag": "number",
          "v": "boolean",
        },
        "hints": {},
        "keys": {
          "--some-flag": "someFlag",
          "-v": "v",
        },
      },
      "options": {
        "someFlag": 52,
        "v": true,
      },
      "positionalArgs": [
        "potato",
        "--hi",
      ],
    }
  `);
});

test("only the first double dash ends option parsing", () => {
  const result = parseArgv(["-v", "--", "child", "--", "-v"]);

  expect(result.options).toEqual({ v: true });
  expect(result.positionalArgs).toEqual(["child", "--", "-v"]);
});

test("basic test (underscores in property names)", () => {
  const result = parseArgv(["-v", "--some_flag", "52", "potato", "--", "--hi"]);

  expect(result).toMatchInlineSnapshot(`
    {
      "metadata": {
        "guesses": {
          "someFlag": "number",
          "v": "boolean",
        },
        "hints": {},
        "keys": {
          "--some_flag": "someFlag",
          "-v": "v",
        },
      },
      "options": {
        "someFlag": 52,
        "v": true,
      },
      "positionalArgs": [
        "potato",
        "--hi",
      ],
    }
  `);
});

test("boolean hint", () => {
  const result = parseArgv(["-v", "potato"], { v: Boolean });

  expect(result).toMatchInlineSnapshot(`
    {
      "metadata": {
        "guesses": {},
        "hints": {
          "v": "boolean",
        },
        "keys": {
          "-v": "v",
        },
      },
      "options": {
        "v": true,
      },
      "positionalArgs": [
        "potato",
      ],
    }
  `);
});

test("number hint", () => {
  const result = parseArgv(
    ["--some-num", "500", "--another-num", "this is a string tho"],
    { someNum: Number, anotherNum: Number },
  );

  expect(result).toMatchInlineSnapshot(`
    {
      "metadata": {
        "guesses": {},
        "hints": {
          "anotherNum": "number",
          "someNum": "number",
        },
        "keys": {
          "--another-num": "anotherNum",
          "--some-num": "someNum",
        },
      },
      "options": {
        "anotherNum": NaN,
        "someNum": 500,
      },
      "positionalArgs": [],
    }
  `);
});

test("null and undefined", () => {
  const result = parseArgv(["--first", "null", "--second", "undefined"]);

  // They get treated as strings.
  expect(result).toMatchInlineSnapshot(`
    {
      "metadata": {
        "guesses": {
          "first": "string",
          "second": "string",
        },
        "hints": {},
        "keys": {
          "--first": "first",
          "--second": "second",
        },
      },
      "options": {
        "first": "null",
        "second": "undefined",
      },
      "positionalArgs": [],
    }
  `);
});

test("null and undefined with String hint", () => {
  const result = parseArgv(["--first", "null", "--second", "undefined"], {
    first: String,
    secong: String,
  });

  expect(result).toMatchInlineSnapshot(`
    {
      "metadata": {
        "guesses": {
          "second": "string",
        },
        "hints": {
          "first": "string",
        },
        "keys": {
          "--first": "first",
          "--second": "second",
        },
      },
      "options": {
        "first": "null",
        "second": "undefined",
      },
      "positionalArgs": [],
    }
  `);
});

test("empty", () => {
  const result = parseArgv([]);

  expect(result).toMatchInlineSnapshot(`
    {
      "metadata": {
        "guesses": {},
        "hints": {},
        "keys": {},
      },
      "options": {},
      "positionalArgs": [],
    }
  `);
});

test("empty string arg", () => {
  const result = parseArgv([""]);

  expect(result).toMatchInlineSnapshot(`
    {
      "metadata": {
        "guesses": {},
        "hints": {},
        "keys": {},
      },
      "options": {},
      "positionalArgs": [
        "",
      ],
    }
  `);
});

test("path hint (./)", () => {
  const result = parseArgv(
    [
      "--first-thing",
      "./blah",
      "--second-thing",
      "./blah",
      "--third-thing",
      "./blah",
    ],
    { firstThing: String, secondThing: Path },
    { getCwd: () => "/some/fake/path" },
  );

  expect(result).toMatchInlineSnapshot(`
    {
      "metadata": {
        "guesses": {
          "thirdThing": "string",
        },
        "hints": {
          "firstThing": "string",
          "secondThing": "path",
        },
        "keys": {
          "--first-thing": "firstThing",
          "--second-thing": "secondThing",
          "--third-thing": "thirdThing",
        },
      },
      "options": {
        "firstThing": "./blah",
        "secondThing": Path {
          "segments": [
            "",
            "some",
            "fake",
            "path",
            "blah",
          ],
          "separator": "/",
        },
        "thirdThing": "./blah",
      },
      "positionalArgs": [],
    }
  `);
});

test("path hint (../)", () => {
  const result = parseArgv(
    [
      "--first-thing",
      "../blah",
      "--second-thing",
      "../blah",
      "--third-thing",
      "../blah",
    ],
    { firstThing: String, secondThing: Path },
    { getCwd: () => "/some/fake/path" },
  );

  expect(result).toMatchInlineSnapshot(`
    {
      "metadata": {
        "guesses": {
          "thirdThing": "string",
        },
        "hints": {
          "firstThing": "string",
          "secondThing": "path",
        },
        "keys": {
          "--first-thing": "firstThing",
          "--second-thing": "secondThing",
          "--third-thing": "thirdThing",
        },
      },
      "options": {
        "firstThing": "../blah",
        "secondThing": Path {
          "segments": [
            "",
            "some",
            "fake",
            "blah",
          ],
          "separator": "/",
        },
        "thirdThing": "../blah",
      },
      "positionalArgs": [],
    }
  `);
});

test("path hint (unqualified input)", () => {
  const result = parseArgv(
    [
      "--first-thing",
      "blah",
      "--second-thing",
      "blah",
      "--third-thing",
      "blah",
    ],
    { firstThing: String, secondThing: Path },
    { getCwd: () => "/some/fake/path" },
  );

  expect(result).toMatchInlineSnapshot(`
    {
      "metadata": {
        "guesses": {
          "thirdThing": "string",
        },
        "hints": {
          "firstThing": "string",
          "secondThing": "path",
        },
        "keys": {
          "--first-thing": "firstThing",
          "--second-thing": "secondThing",
          "--third-thing": "thirdThing",
        },
      },
      "options": {
        "firstThing": "blah",
        "secondThing": Path {
          "segments": [
            "",
            "some",
            "fake",
            "path",
            "blah",
          ],
          "separator": "/",
        },
        "thirdThing": "blah",
      },
      "positionalArgs": [],
    }
  `);
});

test("relative path without hint specified", () => {
  const result = parseArgv(
    [
      "--first-thing",
      "blah",
      "--second-thing",
      "./blah",
      "--third-thing",
      "../blah",
    ],
    {},
    { getCwd: () => "/some/fake/path" },
  );

  // You can only make a path via hint.
  expect(result).toMatchInlineSnapshot(`
    {
      "metadata": {
        "guesses": {
          "firstThing": "string",
          "secondThing": "string",
          "thirdThing": "string",
        },
        "hints": {},
        "keys": {
          "--first-thing": "firstThing",
          "--second-thing": "secondThing",
          "--third-thing": "thirdThing",
        },
      },
      "options": {
        "firstThing": "blah",
        "secondThing": "./blah",
        "thirdThing": "../blah",
      },
      "positionalArgs": [],
    }
  `);
});

test("single-dash multi-char property name", () => {
  const result = parseArgv(["-version", "-help", "yeah"]);

  expect(result).toMatchInlineSnapshot(`
    {
      "metadata": {
        "guesses": {
          "help": "string",
          "version": "boolean",
        },
        "hints": {},
        "keys": {
          "-help": "help",
          "-version": "version",
        },
      },
      "options": {
        "help": "yeah",
        "version": true,
      },
      "positionalArgs": [],
    }
  `);
});

test("property name and value in one arg separated by equals", () => {
  const result = parseArgv([
    "-s=1",
    "--something=true",
    "--no-equals",
    "here",
    "--another_thing=yup",
    "--without-equals",
    "again",
  ]);

  expect(result).toMatchInlineSnapshot(`
    {
      "metadata": {
        "guesses": {
          "anotherThing": "string",
          "noEquals": "string",
          "s": "number",
          "something": "boolean",
          "withoutEquals": "string",
        },
        "hints": {},
        "keys": {
          "--another_thing": "anotherThing",
          "--no-equals": "noEquals",
          "--something": "something",
          "--without-equals": "withoutEquals",
          "-s": "s",
        },
      },
      "options": {
        "anotherThing": "yup",
        "noEquals": "here",
        "s": 1,
        "something": true,
        "withoutEquals": "again",
      },
      "positionalArgs": [],
    }
  `);
});

test("example: ffmpeg argv", () => {
  const result = parseArgv([
    // argv0 is "ffmpeg", so it would go here, but parseArgv doesn't expect argv0
    "-i",
    "demo.mov",
    "-c:v",
    "libx265",
    "-crf",
    "28",
    "demo_out.mp4",
  ]);
  expect(result).toMatchInlineSnapshot(`
    {
      "metadata": {
        "guesses": {
          "cV": "string",
          "crf": "number",
          "i": "string",
        },
        "hints": {},
        "keys": {
          "-c:v": "cV",
          "-crf": "crf",
          "-i": "i",
        },
      },
      "options": {
        "cV": "libx265",
        "crf": 28,
        "i": "demo.mov",
      },
      "positionalArgs": [
        "demo_out.mp4",
      ],
    }
  `);
});

test("repeated flag with arrayOfStrings hint vs String hint", () => {
  const result = parseArgv(
    [
      "--blah",
      "one",
      "--blah",
      "two",
      "--other-blah",
      "three",
      "--other-blah",
      "four",
    ],
    { blah: String, otherBlah: arrayOfStrings },
  );

  expect(result).toMatchInlineSnapshot(`
    {
      "metadata": {
        "guesses": {},
        "hints": {
          "blah": "string",
          "otherBlah": "array of strings",
        },
        "keys": {
          "--blah": "blah",
          "--other-blah": "otherBlah",
        },
      },
      "options": {
        "blah": "two",
        "otherBlah": [
          "three",
          "four",
        ],
      },
      "positionalArgs": [],
    }
  `);
});

test("arrayOfStrings hint with only one value is still an array", () => {
  const result = parseArgv(["--blah", "one"], { blah: arrayOfStrings });

  expect(result).toMatchInlineSnapshot(`
    {
      "metadata": {
        "guesses": {},
        "hints": {
          "blah": "array of strings",
        },
        "keys": {
          "--blah": "blah",
        },
      },
      "options": {
        "blah": [
          "one",
        ],
      },
      "positionalArgs": [],
    }
  `);
});

test("repeated flag without hint gets guessed as array", () => {
  const result = parseArgv(["--blah", "one", "--blah", "two", "--blah=three"]);

  expect(result).toMatchInlineSnapshot(`
    {
      "metadata": {
        "guesses": {
          "blah": "array of strings",
        },
        "hints": {},
        "keys": {
          "--blah": "blah",
        },
      },
      "options": {
        "blah": [
          "one",
          "two",
          "three",
        ],
      },
      "positionalArgs": [],
    }
  `);
});

test("lowerCamelCase flag", () => {
  const result = parseArgv(
    [
      "--firstThing",
      "blah",
      "--second-thing",
      "./blah",
      "--third-thing",
      "../blah",
    ],
    {},
    { getCwd: () => "/some/fake/path" },
  );

  expect(result).toMatchInlineSnapshot(`
    {
      "metadata": {
        "guesses": {
          "firstThing": "string",
          "secondThing": "string",
          "thirdThing": "string",
        },
        "hints": {},
        "keys": {
          "--firstThing": "firstThing",
          "--second-thing": "secondThing",
          "--third-thing": "thirdThing",
        },
      },
      "options": {
        "firstThing": "blah",
        "secondThing": "./blah",
        "thirdThing": "../blah",
      },
      "positionalArgs": [],
    }
  `);
});

test("flags containing acronyms", () => {
  const result = parseArgv([
    "--HTTPServer",
    "localhost",
    "--someURLPath",
    "/api",
    "--fooBARBaz",
    "qux",
    "--ABC",
    "xyz",
  ]);

  expect(result).toMatchInlineSnapshot(`
    {
      "metadata": {
        "guesses": {
          "abc": "string",
          "fooBarBaz": "string",
          "httpServer": "string",
          "someUrlPath": "string",
        },
        "hints": {},
        "keys": {
          "--ABC": "abc",
          "--HTTPServer": "httpServer",
          "--fooBARBaz": "fooBarBaz",
          "--someURLPath": "someUrlPath",
        },
      },
      "options": {
        "abc": "xyz",
        "fooBarBaz": "qux",
        "httpServer": "localhost",
        "someUrlPath": "/api",
      },
      "positionalArgs": [],
    }
  `);
});

test("PascalCase flag", () => {
  const result = parseArgv(["--PascalCaseFlag", "blah"]);

  expect(result).toMatchInlineSnapshot(`
    {
      "metadata": {
        "guesses": {
          "pascalCaseFlag": "string",
        },
        "hints": {},
        "keys": {
          "--PascalCaseFlag": "pascalCaseFlag",
        },
      },
      "options": {
        "pascalCaseFlag": "blah",
      },
      "positionalArgs": [],
    }
  `);
});

test("SCREAMING_SNAKE_CASE flag", () => {
  const result = parseArgv(["--SCREAMING_SNAKE_CASE", "blah"]);

  expect(result).toMatchInlineSnapshot(`
    {
      "metadata": {
        "guesses": {
          "screamingSnakeCase": "string",
        },
        "hints": {},
        "keys": {
          "--SCREAMING_SNAKE_CASE": "screamingSnakeCase",
        },
      },
      "options": {
        "screamingSnakeCase": "blah",
      },
      "positionalArgs": [],
    }
  `);
});

test("UPPER-KEBAB-CASE flag", () => {
  const result = parseArgv(["--UPPER-KEBAB-CASE", "blah"]);

  expect(result).toMatchInlineSnapshot(`
    {
      "metadata": {
        "guesses": {
          "upperKebabCase": "string",
        },
        "hints": {},
        "keys": {
          "--UPPER-KEBAB-CASE": "upperKebabCase",
        },
      },
      "options": {
        "upperKebabCase": "blah",
      },
      "positionalArgs": [],
    }
  `);
});

test("mixed casing styles in one flag", () => {
  const result = parseArgv(["--mixed-case_styleHere", "blah"]);

  expect(result).toMatchInlineSnapshot(`
    {
      "metadata": {
        "guesses": {
          "mixedCaseStyleHere": "string",
        },
        "hints": {},
        "keys": {
          "--mixed-case_styleHere": "mixedCaseStyleHere",
        },
      },
      "options": {
        "mixedCaseStyleHere": "blah",
      },
      "positionalArgs": [],
    }
  `);
});

test("digits in flags", () => {
  const result = parseArgv([
    "--with2Digits",
    "one",
    "--flag2",
    "two",
    "--2flag",
    "three",
  ]);

  expect(result).toMatchInlineSnapshot(`
    {
      "metadata": {
        "guesses": {
          "2flag": "string",
          "flag2": "string",
          "with2Digits": "string",
        },
        "hints": {},
        "keys": {
          "--2flag": "2flag",
          "--flag2": "flag2",
          "--with2Digits": "with2Digits",
        },
      },
      "options": {
        "2flag": "three",
        "flag2": "two",
        "with2Digits": "one",
      },
      "positionalArgs": [],
    }
  `);
});

test("single-letter words", () => {
  const result = parseArgv(["--a-b-c", "blah"]);

  expect(result).toMatchInlineSnapshot(`
    {
      "metadata": {
        "guesses": {
          "aBC": "string",
        },
        "hints": {},
        "keys": {
          "--a-b-c": "aBC",
        },
      },
      "options": {
        "aBC": "blah",
      },
      "positionalArgs": [],
    }
  `);
});

test("negative numbers are values, not flags", () => {
  const result = parseArgv([
    "--num",
    "-5",
    "--float",
    "-3.14",
    "--frac",
    "-.5",
    "--many",
    "-1",
    "--many",
    "-2",
    "-10",
  ]);

  expect(result).toMatchInlineSnapshot(`
    {
      "metadata": {
        "guesses": {
          "float": "number",
          "frac": "string",
          "many": "array of numbers",
          "num": "number",
        },
        "hints": {},
        "keys": {
          "--float": "float",
          "--frac": "frac",
          "--many": "many",
          "--num": "num",
        },
      },
      "options": {
        "float": -3.14,
        "frac": "-.5",
        "many": [
          -1,
          -2,
        ],
        "num": -5,
      },
      "positionalArgs": [
        "-10",
      ],
    }
  `);
});

test("lone dash is a value or positional arg, not a flag", () => {
  const result = parseArgv(["-", "--input", "-"]);

  expect(result).toMatchInlineSnapshot(`
    {
      "metadata": {
        "guesses": {
          "input": "string",
        },
        "hints": {},
        "keys": {
          "--input": "input",
        },
      },
      "options": {
        "input": "-",
      },
      "positionalArgs": [
        "-",
      ],
    }
  `);
});

test("value after equals sign that starts with a dash", () => {
  const result = parseArgv(["--foo=-bar", "--baz=-5"]);

  expect(result).toMatchInlineSnapshot(`
    {
      "metadata": {
        "guesses": {
          "baz": "number",
          "foo": "string",
        },
        "hints": {},
        "keys": {
          "--baz": "baz",
          "--foo": "foo",
        },
      },
      "options": {
        "baz": -5,
        "foo": "-bar",
      },
      "positionalArgs": [],
    }
  `);
});

test("non-ASCII letters in flags", () => {
  const result = parseArgv([
    "--über-cool",
    "yes",
    "--caféAuLait",
    "no",
    "--ÉCOLENormale",
    "x",
  ]);

  expect(result).toMatchInlineSnapshot(`
    {
      "metadata": {
        "guesses": {
          "caféAuLait": "string",
          "écoleNormale": "string",
          "überCool": "string",
        },
        "hints": {},
        "keys": {
          "--caféAuLait": "caféAuLait",
          "--ÉCOLENormale": "écoleNormale",
          "--über-cool": "überCool",
        },
      },
      "options": {
        "caféAuLait": "no",
        "écoleNormale": "x",
        "überCool": "yes",
      },
      "positionalArgs": [],
    }
  `);
});

test("String hint with no value throws", () => {
  // flag is the last arg
  expect(() =>
    parseArgv(["--name"], { name: String }),
  ).toThrowErrorMatchingInlineSnapshot(
    `[Error: "--name" requires a string argument, but received: undefined]`,
  );

  // flag is followed by another flag
  expect(() =>
    parseArgv(["--name", "--other"], { name: String }),
  ).toThrowErrorMatchingInlineSnapshot(
    `[Error: "--name" requires a string argument, but received: undefined]`,
  );

  // array hint
  expect(() =>
    parseArgv(["--name", "one", "--name"], { name: arrayOfStrings }),
  ).toThrowErrorMatchingInlineSnapshot(
    `[Error: "--name" requires a string argument, but received: undefined]`,
  );
});

test("Path hint with no value throws", () => {
  // flag is the last arg
  expect(() =>
    parseArgv(["--file"], { file: Path }),
  ).toThrowErrorMatchingInlineSnapshot(
    `[Error: "--file" requires a filesystem path argument, but received: undefined]`,
  );

  // flag is followed by another flag
  expect(() =>
    parseArgv(["--file", "--other"], { file: Path }),
  ).toThrowErrorMatchingInlineSnapshot(
    `[Error: "--file" requires a filesystem path argument, but received: undefined]`,
  );

  // array hint
  expect(() =>
    parseArgv(["--file", "./one", "--file"], { file: arrayOfPaths }),
  ).toThrowErrorMatchingInlineSnapshot(
    `[Error: "--file" requires a filesystem path argument, but received: undefined]`,
  );
});
