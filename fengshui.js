/*
 * Feng shui calculator: a clean rebuild of the logic in Master Ma 1.3.0
 * (original: assets/www/js/Fortune.js, and calcAge in assets/www/js/my-app.js).
 *
 * It returns the same answers as the original, except that 12 wrong Chinese New
 * Year dates are corrected. Oddities that were kept are marked "AS ORIGINAL".
 * test/compare.js checks this.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.FengShui = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var FIRST_YEAR = 1924;
  var LAST_YEAR = 2124;

  var ELEMENTS = {
    Water: { en: 'Water', th: 'น้ำ' },
    Wood: { en: 'Wood', th: 'ไม้' },
    Fire: { en: 'Fire', th: 'ไฟ' },
    Earth: { en: 'Earth', th: 'ดิน' },
    Metal: { en: 'Metal', th: 'โลหะ' }
  };

  var GROUPS = {
    East: { en: 'East', th: 'ตะวันออก' },
    West: { en: 'West', th: 'ตะวันตก' }
  };

  // In cycle order from Rat. "direction" comes from the app's compass picture.
  // The original code spells Snake as "Sanke".
  var ZODIAC = [
    { en: 'Rat', th: 'หนู', element: 'Water', direction: 'N' },
    { en: 'Ox', th: 'วัว', element: 'Earth', direction: 'NE1' },
    { en: 'Tiger', th: 'เสือ', element: 'Wood', direction: 'NE3' },
    { en: 'Rabbit', th: 'กระต่าย', element: 'Wood', direction: 'E2' },
    { en: 'Dragon', th: 'มังกร', element: 'Earth', direction: 'SE1' },
    { en: 'Snake', th: 'งูเล็ก', element: 'Fire', direction: 'SE3' },
    { en: 'Horse', th: 'ม้า', element: 'Fire', direction: 'S2' },
    { en: 'Goat', th: 'แพะ', element: 'Earth', direction: 'SW1' },
    { en: 'Monkey', th: 'ลิง', element: 'Metal', direction: 'SW3' },
    { en: 'Rooster', th: 'ไก่', element: 'Metal', direction: 'W2' },
    { en: 'Dog', th: 'สุนัข', element: 'Earth', direction: 'NW1' },
    { en: 'Pig', th: 'หมู', element: 'Water', direction: 'NW3' }
  ];

  // Feng shui number -> element and East/West group. 5 is never a final answer.
  var NUMBERS = {
    1: { element: 'Water', group: 'East' },
    2: { element: 'Earth', group: 'West' },
    3: { element: 'Wood', group: 'East' },
    4: { element: 'Wood', group: 'East' },
    6: { element: 'Metal', group: 'West' },
    7: { element: 'Metal', group: 'West' },
    8: { element: 'Earth', group: 'West' },
    9: { element: 'Fire', group: 'East' }
  };

  // Chinese New Year as [day, month] for 1924, 1925, ... 2124.
  // Checked against the Hong Kong Observatory. 12 dates up to 2024 differ from the original app.
  var NEW_YEAR = [
    [5, 2], [24, 1], [13, 2], [2, 2], [23, 1], [10, 2],                                   // 1924-1929
    [30, 1], [17, 2], [6, 2], [26, 1], [14, 2], [4, 2], [24, 1], [11, 2], [31, 1], [19, 2], // 1930s
    [8, 2], [27, 1], [15, 2], [5, 2], [25, 1], [13, 2], [2, 2], [22, 1], [10, 2], [29, 1],  // 1940s
    [17, 2], [6, 2], [27, 1], [14, 2], [3, 2], [24, 1], [12, 2], [31, 1], [18, 2], [8, 2],  // 1950s
    [28, 1], [15, 2], [5, 2], [25, 1], [13, 2], [2, 2], [21, 1], [9, 2], [30, 1], [17, 2],  // 1960s
    [6, 2], [27, 1], [15, 2], [3, 2], [23, 1], [11, 2], [31, 1], [18, 2], [7, 2], [28, 1],  // 1970s
    [16, 2], [5, 2], [25, 1], [13, 2], [2, 2], [20, 2], [9, 2], [29, 1], [17, 2], [6, 2],   // 1980s
    [27, 1], [15, 2], [4, 2], [23, 1], [10, 2], [31, 1], [19, 2], [7, 2], [28, 1], [16, 2], // 1990s
    [5, 2], [24, 1], [12, 2], [1, 2], [22, 1], [9, 2], [29, 1], [18, 2], [7, 2], [26, 1],   // 2000s
    [14, 2], [3, 2], [23, 1], [10, 2], [31, 1], [19, 2], [8, 2], [28, 1], [16, 2], [5, 2],  // 2010s
    [25, 1], [12, 2], [1, 2], [22, 1], [10, 2],                                             // 2020-2024
    // Not in the original app. 2025-2100: Hong Kong Observatory. 2101-2124: calculated from the new moons.
    [29, 1], [17, 2], [6, 2], [26, 1], [13, 2], // 2025-2029
    [3, 2], [23, 1], [11, 2], [31, 1], [19, 2], [8, 2], [28, 1], [15, 2], [4, 2], [24, 1], // 2030s
    [12, 2], [1, 2], [22, 1], [10, 2], [30, 1], [17, 2], [6, 2], [26, 1], [14, 2], [2, 2], // 2040s
    [23, 1], [11, 2], [1, 2], [19, 2], [8, 2], [28, 1], [15, 2], [4, 2], [24, 1], [12, 2], // 2050s
    [2, 2], [21, 1], [9, 2], [29, 1], [17, 2], [5, 2], [26, 1], [14, 2], [3, 2], [23, 1], // 2060s
    [11, 2], [31, 1], [19, 2], [7, 2], [27, 1], [15, 2], [5, 2], [24, 1], [12, 2], [2, 2], // 2070s
    [22, 1], [9, 2], [29, 1], [17, 2], [6, 2], [26, 1], [14, 2], [3, 2], [24, 1], [10, 2], // 2080s
    [30, 1], [18, 2], [7, 2], [27, 1], [15, 2], [5, 2], [25, 1], [12, 2], [1, 2], [21, 1], // 2090s
    [9, 2], [29, 1], [17, 2], [7, 2], [28, 1], [15, 2], [4, 2], [24, 1], [12, 2], [31, 1], // 2100s
    [19, 2], [8, 2], [29, 1], [16, 2], [6, 2], [26, 1], [14, 2], [2, 2], [22, 1], [10, 2], // 2110s
    [30, 1], [17, 2], [7, 2], [27, 1], [15, 2] // 2120-2124
  ];

  // The wrong [day, month] the original app has for these 12 years.
  // Used only to tell people when the original app shows something else.
  var ORIGINAL_NEW_YEAR = {
    1941: [27, 2], 1943: [5, 1], 1944: [26, 1], 1947: [22, 2], 1949: [25, 1], 1952: [26, 1],
    1963: [26, 1], 2001: [25, 1], 2002: [14, 1], 2003: [2, 2], 2006: [30, 1], 2018: [18, 2]
  };

  function digitSum(n) {
    return String(n).split('').reduce(function (sum, c) { return sum + Number(c); }, 0);
  }

  // Someone born before Chinese New Year belongs to the previous year.
  function yearFrom(start, day, month, year) {
    var before = month < start[1] || (month === start[1] && day < start[0]);
    return before ? year - 1 : year;
  }
  function fengShuiYear(day, month, year) {
    return yearFrom(NEW_YEAR[year - FIRST_YEAR], day, month, year);
  }

  // null, or what the original app shows when its wrong date changes the answer.
  function correction(day, month, year, gender) {
    var wrong = ORIGINAL_NEW_YEAR[year];
    if (!wrong) return null;
    var y = yearFrom(wrong, day, month, year);
    if (y === fengShuiYear(day, month, year)) return null;
    return {
      originalDate: wrong,
      realDate: NEW_YEAR[year - FIRST_YEAR],
      zodiac: ZODIAC[(y - 1912) % 12],
      number: fengShuiNumber(y, gender).value
    };
  }

  // Returns the number and each step on the way to it.
  function fengShuiNumber(fsYear, gender) {
    var sum = digitSum(fsYear);
    var digit = sum >= 10 ? digitSum(sum) : sum; // two rounds, never more, as original
    var raw = gender === 'male' ? 11 - digit : 4 + digit;
    var n = raw >= 10 ? digitSum(raw) : raw;
    var wasFive = n === 5;                       // 5 is swapped: men 2, women 8
    return { value: wasFive ? (gender === 'male' ? 2 : 8) : n, wasFive: wasFive,
      sum: sum, digit: digit, raw: raw, beforeSwap: n };
  }

  // Birth element depends only on day and month. The original compares
  // timestamps in 1989 that are midnight Thai time; these are those dates.
  var BIRTH_PERIODS = [ // [day, month] each period starts
    { element: 'Fire', from: [1, 1] },
    { element: 'Metal', from: [20, 2] },
    { element: 'Water', from: [5, 5] },
    { element: 'Wood', from: [8, 8] },
    { element: 'Fire', from: [8, 11] }
  ];
  // Date.UTC rolls impossible dates forward (30 Feb -> 2 Mar), as original.
  function dayOfYear(day, month) {
    return Math.round((Date.UTC(1989, month - 1, day) - Date.UTC(1989, 0, 1)) / 864e5);
  }
  function birthPeriod(day, month) {
    var i = BIRTH_PERIODS.length - 1;
    while (dayOfYear(day, month) < dayOfYear(BIRTH_PERIODS[i].from[0], BIRTH_PERIODS[i].from[1])) i--;
    return i;
  }

  // Highlights on the compass. Each is a group number 1-4 plus its members.
  function compassGroup(id, indexes) {
    return { id: id, zodiac: indexes.map(function (i) { return ZODIAC[i % 12]; }) };
  }
  function neighbours(z) {        // "merge_three": three side by side
    var g = Math.floor(((z + 1) % 12) / 3);
    return compassGroup(g + 1, [g * 3 + 11, g * 3 + 12, g * 3 + 13]);
  }
  function triangle(z) {          // "line_three": three joined by a triangle
    var g = z % 4;
    return compassGroup(g + 1, [g, g + 4, g + 8]);
  }

  /*
   * day 1-31, month 1-12, year 1924-2124 (CE), gender 'male' or 'female'.
   * Returns null outside those years (the app shows "เกิน 100 ปี").
   */
  function calculate(input) {
    var day = Number(input.day), month = Number(input.month), year = Number(input.year);
    var gender = input.gender;
    if (gender !== 'male' && gender !== 'female') throw new RangeError('gender must be male or female');
    if (!(Number.isInteger(day) && day >= 1 && day <= 31)) throw new RangeError('day must be 1-31');
    if (!(Number.isInteger(month) && month >= 1 && month <= 12)) throw new RangeError('month must be 1-12');
    if (!Number.isInteger(year)) throw new RangeError('year must be a whole number');
    if (year < FIRST_YEAR || year > LAST_YEAR) return null;

    var fsYear = fengShuiYear(day, month, year);
    var z = (fsYear - 1912) % 12; // 1912 was a Rat year
    var number = fengShuiNumber(fsYear, gender);
    var info = NUMBERS[number.value];
    return {
      fengShuiYear: fsYear,
      zodiac: ZODIAC[z],                          // นักษัตร
      birthElement: ELEMENTS[BIRTH_PERIODS[birthPeriod(day, month)].element], // ธาตุกำเนิด
      zodiacElement: ELEMENTS[ZODIAC[z].element], // ธาตุนักษัตร
      fengShuiElement: ELEMENTS[info.element],    // ธาตุฮวงจุ้ย
      number: number.value,                       // หมายเลข
      group: GROUPS[info.group],                  // ประเภทฮวงจุ้ย
      note: number.wasFive ? number.value + ' จาก 5' : null,
      working: { newYear: NEW_YEAR[year - FIRST_YEAR], birthPeriod: birthPeriod(day, month), steps: number },
      correction: correction(day, month, year, gender),
      neighbours: neighbours(z),
      triangle: triangle(z)
    };
  }

  /*
   * Age as the app shows it. "today" is optional.
   * AS ORIGINAL: if the birth month is later in the year than the current
   * month, the month count is 1 too high; February always counts as 28 days.
   */
  function age(day, month, year, today) {
    var now = today || new Date();
    var d = now.getDate(), m = now.getMonth() + 1;
    var years = now.getFullYear() - year;
    var months = m - month;
    var days = d - day;
    var daysThisMonth = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1];

    if (months > 0) {
      if (days < 0) months -= 1;
    } else if (months === 0) {
      if (days < 0) { months = 11; years -= 1; }
    } else {
      years -= 1;
      months = days < 0 ? 12 + months : 13 + months;
    }
    if (days < 0) days += daysThisMonth;
    return { years: years, months: months, days: days };
  }

  // How two elements relate, read from the original app's star picture.
  // Clockwise = supports; the arrows inside the star = destroys.
  var CYCLE = ['Wood', 'Fire', 'Earth', 'Metal', 'Water'];
  // Returns { type: 'same' | 'supports' | 'destroys', from, to }: "from" acts on "to".
  function relation(a, b) {
    var step = (CYCLE.indexOf(b) - CYCLE.indexOf(a) + 5) % 5;
    if (step === 0) return { type: 'same', from: a, to: b };
    if (step === 1) return { type: 'supports', from: a, to: b };
    if (step === 2) return { type: 'destroys', from: a, to: b };
    return relation(b, a);
  }

  return {
    calculate: calculate,
    relation: relation,
    CYCLE: CYCLE,
    age: age,
    ZODIAC: ZODIAC,
    ELEMENTS: ELEMENTS,
    NEW_YEAR: NEW_YEAR,
    NUMBERS: NUMBERS,
    BIRTH_PERIODS: BIRTH_PERIODS,
    dayOfYear: dayOfYear,
    FIRST_YEAR: FIRST_YEAR,
    LAST_YEAR: LAST_YEAR
  };
});
