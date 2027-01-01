export const skills = [
  {
    "id": "expand",
    "title": "Expanding and collecting algebraic terms",
    "resource": "year9_algebraic_techniques_notes.html",
    "questions": [
      {
        "prompt": "Expand and simplify 3(x − 4) + 2x.",
        "answer": "5x − 12",
        "options": [
          "5x − 4",
          "3x − 12",
          "5x + 12",
          "5x − 12"
        ],
        "explanation": "Distribute 3 to both terms, then add the like terms: 3x − 12 + 2x = 5x − 12."
      },
      {
        "prompt": "Expand (x + 3)(x − 2).",
        "answer": "x² + x − 6",
        "options": [
          "x² + x − 6",
          "x² − x − 6",
          "x² + x + 6",
          "x² − 6"
        ],
        "explanation": "Multiply each term by each term: x² − 2x + 3x − 6 = x² + x − 6."
      },
      {
        "prompt": "Expand and simplify −2(3x − 5) + x.",
        "answer": "−5x + 10",
        "options": [
          "7x + 10",
          "−5x + 10",
          "−5x − 10",
          "−6x + 10"
        ],
        "explanation": "−2 × 3x = −6x and −2 × (−5) = 10; adding x gives −5x + 10."
      },
      {
        "prompt": "Expand (2x − 1)(x + 4).",
        "answer": "2x² + 7x − 4",
        "options": [
          "2x² − 7x − 4",
          "2x² + 8x − 1",
          "2x² + 7x − 4",
          "2x² + 9x − 4"
        ],
        "explanation": "2x² + 8x − x − 4 = 2x² + 7x − 4."
      }
    ],
    "rescue": "maths-rescue.html#algebra/expand"
  },
  {
    "id": "linear-equations",
    "title": "Solving linear equations",
    "resource": "year9_equations_notes.html",
    "questions": [
      {
        "prompt": "Solve 4x − 7 = 2x + 5.",
        "answer": "x = 6",
        "options": [
          "x = 1",
          "x = 3",
          "x = 6",
          "x = −6"
        ],
        "explanation": "Subtract 2x and add 7: 2x = 12, so x = 6."
      },
      {
        "prompt": "Solve 3(x − 2) = 15.",
        "answer": "x = 7",
        "options": [
          "x = 3",
          "x = 5",
          "x = 11",
          "x = 7"
        ],
        "explanation": "Divide by 3: x − 2 = 5. Add 2: x = 7."
      },
      {
        "prompt": "Solve 5x + 3 = 2x − 9.",
        "answer": "x = −4",
        "options": [
          "x = −4",
          "x = 4",
          "x = −2",
          "x = −6"
        ],
        "explanation": "Subtract 2x and 3: 3x = −12, so x = −4."
      },
      {
        "prompt": "Solve 2(x + 4) = 18.",
        "answer": "x = 5",
        "options": [
          "x = 9",
          "x = 5",
          "x = 13",
          "x = 7"
        ],
        "explanation": "Divide by 2: x + 4 = 9. Subtract 4: x = 5."
      }
    ],
    "rescue": "maths-rescue.html#equations/two-step"
  },
  {
    "id": "factorise",
    "title": "Factorising and solving quadratics",
    "resource": "year10-core/nli_notes.html",
    "questions": [
      {
        "prompt": "Factorise x² − x − 12.",
        "answer": "(x − 4)(x + 3)",
        "options": [
          "(x − 4)(x − 3)",
          "(x − 4)(x + 3)",
          "(x + 4)(x − 3)",
          "(x − 6)(x + 2)"
        ],
        "explanation": "The numbers −4 and 3 multiply to −12 and add to −1."
      },
      {
        "prompt": "Solve x² − 5x + 6 = 0.",
        "answer": "x = 2 or 3",
        "options": [
          "x = 1 or 6",
          "x = 5 or 6",
          "x = 2 or 3",
          "x = −2 or −3"
        ],
        "explanation": "Factorise: (x − 2)(x − 3) = 0. Either factor can be zero."
      },
      {
        "prompt": "Factorise x² + 2x − 15.",
        "answer": "(x + 5)(x − 3)",
        "options": [
          "(x − 5)(x + 3)",
          "(x + 3)(x + 5)",
          "(x + 1)(x − 15)",
          "(x + 5)(x − 3)"
        ],
        "explanation": "5 and −3 multiply to −15 and add to 2."
      },
      {
        "prompt": "Solve x² + x − 6 = 0.",
        "answer": "x = −3 or 2",
        "options": [
          "x = −3 or 2",
          "x = 3 or −2",
          "x = −1 or 6",
          "x = −3 or −2"
        ],
        "explanation": "(x + 3)(x − 2) = 0, giving x = −3 or x = 2."
      }
    ]
  },
  {
    "id": "gradient",
    "title": "Gradient and intercepts",
    "resource": "year10-core/lin_notes.html",
    "questions": [
      {
        "prompt": "Find the gradient of the line through (1, 2) and (4, 8).",
        "answer": "2",
        "options": [
          "2",
          "1/2",
          "3",
          "6"
        ],
        "explanation": "Gradient = change in y / change in x = (8 − 2)/(4 − 1) = 2."
      },
      {
        "prompt": "Use the graph to find the y-intercept.",
        "answer": "−2",
        "options": [
          "−1",
          "−2",
          "2",
          "1"
        ],
        "explanation": "The line crosses the y-axis at (0, −2), so the y-intercept is −2.",
        "visual": "line-a"
      },
      {
        "prompt": "Find the gradient of the line through (−2, 5) and (2, −3).",
        "answer": "−2",
        "options": [
          "−1/2",
          "−8",
          "−2",
          "2"
        ],
        "explanation": "Gradient = (−3 − 5)/(2 − (−2)) = −8/4 = −2."
      },
      {
        "prompt": "Use the graph to find the y-intercept.",
        "answer": "3",
        "options": [
          "−3",
          "2",
          "−2",
          "3"
        ],
        "explanation": "The line crosses the y-axis at (0, 3), so the y-intercept is 3.",
        "visual": "line-b"
      }
    ]
  },
  {
    "id": "indices",
    "title": "Index laws and negative powers",
    "resource": "year9_indices_notes.html",
    "questions": [
      {
        "prompt": "Simplify a³ × a⁵.",
        "answer": "a⁸",
        "options": [
          "a¹⁵",
          "a²",
          "2a⁸",
          "a⁸"
        ],
        "explanation": "When multiplying powers with the same base, add the exponents."
      },
      {
        "prompt": "Evaluate 2⁻³.",
        "answer": "1/8",
        "options": [
          "1/8",
          "−8",
          "−6",
          "1/6"
        ],
        "explanation": "A negative index means take the reciprocal: 2⁻³ = 1/2³ = 1/8."
      },
      {
        "prompt": "Simplify (x³)².",
        "answer": "x⁶",
        "options": [
          "2x³",
          "x⁶",
          "x⁵",
          "x⁹"
        ],
        "explanation": "When raising a power to a power, multiply the exponents: 3 × 2 = 6."
      },
      {
        "prompt": "Evaluate 3⁻².",
        "answer": "1/9",
        "options": [
          "1/6",
          "9",
          "1/9",
          "−9"
        ],
        "explanation": "3⁻² = 1/3² = 1/9."
      }
    ]
  },
  {
    "id": "roots",
    "title": "Square roots and fractional powers",
    "resource": "year9_indices_notes.html",
    "questions": [
      {
        "prompt": "Evaluate √81.",
        "answer": "9",
        "options": [
          "40.5",
          "±9",
          "9",
          "−9"
        ],
        "explanation": "The square-root symbol means the principal (nonnegative) square root."
      },
      {
        "prompt": "Evaluate \\(27^{\\frac{2}{3}}\\).",
        "answer": "9",
        "options": [
          "18",
          "6",
          "3",
          "9"
        ],
        "explanation": "Take the cube root of 27, then square: 3² = 9."
      },
      {
        "prompt": "Evaluate √144.",
        "answer": "12",
        "options": [
          "12",
          "±12",
          "72",
          "−12"
        ],
        "explanation": "The principal square root is 12 because 12² = 144."
      },
      {
        "prompt": "Evaluate \\(16^{\\frac{3}{4}}\\).",
        "answer": "8",
        "options": [
          "2",
          "8",
          "12",
          "4"
        ],
        "explanation": "Take the fourth root of 16 (2), then cube: 2³ = 8."
      }
    ]
  },
  {
    "id": "fractions",
    "title": "Fractions and algebraic fractions",
    "resource": "maths-advanced/year-11/working-with-functions/algebraic-techniques.html#classroom-data-algebra-complete-revision",
    "questions": [
      {
        "prompt": "Find 3/4 − 1/6 in simplest form.",
        "answer": "7/12",
        "options": [
          "5/12",
          "7/12",
          "2/2",
          "2/10"
        ],
        "explanation": "Use denominator 12: 9/12 − 2/12 = 7/12."
      },
      {
        "prompt": "Simplify (3x)/(6x²) for x ≠ 0.",
        "answer": "1/(2x)",
        "options": [
          "1/2",
          "2x",
          "1/(2x)",
          "x/2"
        ],
        "explanation": "Cancel 3 and one factor of x: 3x/(6x²) = 1/(2x)."
      },
      {
        "prompt": "Find 2/3 + 1/5 in simplest form.",
        "answer": "13/15",
        "options": [
          "3/8",
          "3/15",
          "7/15",
          "13/15"
        ],
        "explanation": "Use denominator 15: 10/15 + 3/15 = 13/15."
      },
      {
        "prompt": "Simplify (8a²)/(12a) for a ≠ 0.",
        "answer": "2a/3",
        "options": [
          "2a/3",
          "2/(3a)",
          "2/3",
          "3a/2"
        ],
        "explanation": "Cancel common factors of 4 and a: 8a²/(12a) = 2a/3."
      }
    ],
    "rescue": "maths-rescue.html#fractions"
  },
  {
    "id": "pythagoras",
    "title": "Pythagoras and right triangles",
    "resource": "year9_trigonometry_notes.html",
    "questions": [
      {
        "prompt": "A right triangle has legs 6 cm and 8 cm. Find its hypotenuse.",
        "answer": "10 cm",
        "options": [
          "10 cm",
          "14 cm",
          "7 cm",
          "100 cm"
        ],
        "explanation": "c² = 6² + 8² = 100, hence c = 10 cm."
      },
      {
        "prompt": "A right triangle has hypotenuse 13 m and one leg 5 m. Find the other leg.",
        "answer": "12 m",
        "options": [
          "144 m",
          "12 m",
          "8 m",
          "18 m"
        ],
        "explanation": "The missing leg is √(13² − 5²) = √144 = 12 m."
      },
      {
        "prompt": "A ladder forms a right triangle with vertical height 12 m and horizontal distance 5 m. How long is the ladder?",
        "answer": "13 m",
        "options": [
          "7 m",
          "169 m",
          "13 m",
          "17 m"
        ],
        "explanation": "The ladder is the hypotenuse: √(12² + 5²) = 13 m."
      },
      {
        "prompt": "A right triangle has hypotenuse 17 cm and one leg 8 cm. Find the other leg.",
        "answer": "15 cm",
        "options": [
          "9 cm",
          "25 cm",
          "225 cm",
          "15 cm"
        ],
        "explanation": "√(17² − 8²) = √225 = 15 cm."
      }
    ]
  },
  {
    "id": "right-trig",
    "title": "Right-triangle trigonometric ratios",
    "resource": "year10-core/trg_notes.html",
    "questions": [
      {
        "prompt": "For an acute angle θ, the opposite side is 5 and the hypotenuse is 13. Find sin θ.",
        "answer": "5/13",
        "options": [
          "12/13",
          "13/5",
          "5/12",
          "5/13"
        ],
        "explanation": "Sine is opposite divided by hypotenuse."
      },
      {
        "prompt": "For an angle θ in a right triangle, the adjacent side is 8 and the opposite side is 6. Find tan θ.",
        "answer": "3/4",
        "options": [
          "3/4",
          "4/3",
          "3/5",
          "4/5"
        ],
        "explanation": "Tangent = opposite/adjacent = 6/8 = 3/4."
      },
      {
        "prompt": "For an acute angle θ, the adjacent side is 12 and the hypotenuse 13. Find cos θ.",
        "answer": "12/13",
        "options": [
          "5/12",
          "12/13",
          "5/13",
          "13/12"
        ],
        "explanation": "Cosine is adjacent divided by hypotenuse."
      },
      {
        "prompt": "An acute angle θ satisfies sin θ = 1/2. What is θ?",
        "answer": "30°",
        "options": [
          "45°",
          "90°",
          "30°",
          "60°"
        ],
        "explanation": "sin 30° = 1/2; 30° is the acute solution."
      }
    ]
  },
  {
    "id": "angles",
    "title": "Angle facts and degree measure",
    "resource": "year9_trigonometry_notes.html",
    "questions": [
      {
        "prompt": "A triangle has angles 48° and 67°. Find the third angle.",
        "answer": "65°",
        "options": [
          "75°",
          "113°",
          "65°",
          "115°"
        ],
        "explanation": "Triangle angles total 180°: 180 − 48 − 67 = 65."
      },
      {
        "prompt": "An angle and 138° form a straight line. What is the angle?",
        "answer": "42°",
        "options": [
          "52°",
          "138°",
          "222°",
          "42°"
        ],
        "explanation": "Angles on a straight line total 180°: 180 − 138 = 42."
      },
      {
        "prompt": "A triangle has angles 35° and 84°. Find the third angle.",
        "answer": "61°",
        "options": [
          "61°",
          "119°",
          "71°",
          "49°"
        ],
        "explanation": "180 − 35 − 84 = 61°."
      },
      {
        "prompt": "An angle and 112° form a straight line. What is the angle?",
        "answer": "68°",
        "options": [
          "248°",
          "68°",
          "78°",
          "112°"
        ],
        "explanation": "180 − 112 = 68°."
      }
    ]
  },
  {
    "id": "unit-circle",
    "title": "Exact trigonometric values and signs",
    "resource": "maths-advanced/year-11/trigonometry-and-measure-of-angles/trigonometry-with-angles-of-any-magnitude.html#classroom-data-ta-complete-trigonometry-with-angles-of-any-magnitude-1",
    "questions": [
      {
        "prompt": "Find cos 60°.",
        "answer": "1/2",
        "options": [
          "√2/2",
          "1/2",
          "√3/2",
          "1"
        ],
        "explanation": "From the 30°–60°–90° triangle, cos 60° = 1/2."
      },
      {
        "prompt": "What is the sign of sin 150°?",
        "answer": "Positive",
        "options": [
          "Zero",
          "Undefined",
          "Positive",
          "Negative"
        ],
        "explanation": "150° lies in quadrant II, where sine (the y-coordinate) is positive."
      },
      {
        "prompt": "Find sin 45°.",
        "answer": "√2/2",
        "options": [
          "1/2",
          "√3/2",
          "1",
          "√2/2"
        ],
        "explanation": "In a 45°–45°–90° triangle, sine is 1/√2 = √2/2."
      },
      {
        "prompt": "What is the sign of cos 210°?",
        "answer": "Negative",
        "options": [
          "Negative",
          "Positive",
          "Zero",
          "Undefined"
        ],
        "explanation": "210° lies in quadrant III, where cosine (the x-coordinate) is negative."
      }
    ]
  },
  {
    "id": "radians",
    "title": "Radians and degrees",
    "resource": "maths-advanced/year-11/trigonometry-and-measure-of-angles/radians.html#classroom-data-ta-complete-radians-0",
    "questions": [
      {
        "prompt": "Convert 180° to radians.",
        "answer": "π",
        "options": [
          "π",
          "2π",
          "π/2",
          "180π"
        ],
        "explanation": "180° = π radians."
      },
      {
        "prompt": "Convert π/3 radians to degrees.",
        "answer": "60°",
        "options": [
          "120°",
          "60°",
          "30°",
          "90°"
        ],
        "explanation": "Multiply π/3 by 180/π: 60°."
      },
      {
        "prompt": "Convert 90° to radians.",
        "answer": "π/2",
        "options": [
          "π",
          "2π",
          "π/2",
          "π/3"
        ],
        "explanation": "90° is half of 180°, so π/2 radians."
      },
      {
        "prompt": "Convert 3π/4 radians to degrees.",
        "answer": "135°",
        "options": [
          "45°",
          "120°",
          "270°",
          "135°"
        ],
        "explanation": "Multiply 3π/4 by 180/π: 135°."
      }
    ]
  },
  {
    "id": "substitute",
    "title": "Function notation and substitution",
    "resource": "maths-advanced/year-11/working-with-functions/introduction-to-functions-and-relations.html#classroom-data-intro-complete-2",
    "questions": [
      {
        "prompt": "If f(x) = 2x² − 3, find f(−2).",
        "answer": "5",
        "options": [
          "−11",
          "1",
          "−7",
          "5"
        ],
        "explanation": "Substitute −2: 2(−2)² − 3 = 8 − 3 = 5."
      },
      {
        "prompt": "If g(x) = 3x + 1, find g(a + 2).",
        "answer": "3a + 7",
        "options": [
          "3a + 7",
          "3a + 3",
          "3a + 2",
          "a + 7"
        ],
        "explanation": "Substitute a + 2: 3(a + 2) + 1 = 3a + 7."
      },
      {
        "prompt": "If f(x) = x² + 4x, find f(−3).",
        "answer": "−3",
        "options": [
          "3",
          "−3",
          "21",
          "−21"
        ],
        "explanation": "(−3)² + 4(−3) = 9 − 12 = −3."
      },
      {
        "prompt": "If h(x) = 2x − 5, find h(t − 1).",
        "answer": "2t − 7",
        "options": [
          "2t − 4",
          "t − 7",
          "2t − 7",
          "2t − 6"
        ],
        "explanation": "2(t − 1) − 5 = 2t − 2 − 5 = 2t − 7."
      }
    ]
  },
  {
    "id": "domain",
    "title": "Domain restrictions and zero denominators",
    "resource": "maths-advanced/year-11/working-with-functions/introduction-to-functions-and-relations.html#classroom-data-intro-complete-3",
    "questions": [
      {
        "prompt": "Which real value is excluded from the domain of f(x) = 1/(x − 4)?",
        "answer": "x = 4",
        "options": [
          "x = 0",
          "x = 1",
          "x = 4",
          "x = −4"
        ],
        "explanation": "A denominator cannot be zero: x − 4 = 0 at x = 4."
      },
      {
        "prompt": "What is the real domain of f(x) = √(x − 2)?",
        "answer": "x ≥ 2",
        "options": [
          "x > 2",
          "x ≤ 2",
          "All real x",
          "x ≥ 2"
        ],
        "explanation": "For a real square root the radicand must be nonnegative: x − 2 ≥ 0."
      },
      {
        "prompt": "Which real value is excluded from f(x) = 3/(x + 5)?",
        "answer": "x = −5",
        "options": [
          "x = −5",
          "x = 5",
          "x = 0",
          "x = 3"
        ],
        "explanation": "x + 5 cannot equal zero, so x = −5 is excluded."
      },
      {
        "prompt": "What is the real domain of f(x) = √(7 − x)?",
        "answer": "x ≤ 7",
        "options": [
          "All real x",
          "x ≤ 7",
          "x ≥ 7",
          "x < 7"
        ],
        "explanation": "Require 7 − x ≥ 0, so x ≤ 7."
      }
    ]
  },
  {
    "id": "quadratic-graphs",
    "title": "Reading quadratic graph features",
    "resource": "year10-core/nli_notes.html",
    "questions": [
      {
        "prompt": "The parabola y = (x − 3)² + 2 has which turning point?",
        "answer": "(3, 2)",
        "options": [
          "(2, 3)",
          "(3, 2)",
          "(−3, 2)",
          "(3, −2)"
        ],
        "explanation": "The square is smallest at x = 3, giving y = 2."
      },
      {
        "prompt": "What are the x-intercepts of the parabola shown?",
        "answer": "−2 and 2",
        "options": [
          "0 and 4",
          "−2 and 0",
          "−2 and 2",
          "−4 and 4"
        ],
        "explanation": "The parabola crosses the x-axis at (−2, 0) and (2, 0).",
        "visual": "parabola-a"
      },
      {
        "prompt": "The parabola y = −(x + 1)² + 5 has which turning point?",
        "answer": "(−1, 5)",
        "options": [
          "(1, 5)",
          "(−1, −5)",
          "(5, −1)",
          "(−1, 5)"
        ],
        "explanation": "The squared expression is zero at x = −1; the negative sign makes this a maximum."
      },
      {
        "prompt": "What are the x-intercepts of the parabola shown?",
        "answer": "1 and 3",
        "options": [
          "1 and 3",
          "−1 and −3",
          "0 and 4",
          "2 and 3"
        ],
        "explanation": "The parabola crosses the x-axis at (1, 0) and (3, 0).",
        "visual": "parabola-b"
      }
    ]
  },
  {
    "id": "transform",
    "title": "Translations and reflections",
    "resource": "maths-advanced/year-11/graph-transformations/translations.html#classroom-data-gt-complete-0",
    "questions": [
      {
        "prompt": "If y = f(x) is shifted up by 4, what is the new equation?",
        "answer": "y = f(x) + 4",
        "options": [
          "y = f(x) + 4",
          "y = f(x + 4)",
          "y = f(x − 4)",
          "y = 4f(x)"
        ],
        "explanation": "Add 4 to every output to move the graph up."
      },
      {
        "prompt": "What does y = f(x − 3) do to y = f(x)?",
        "answer": "Shifts right by 3",
        "options": [
          "Stretches vertically by 3",
          "Shifts right by 3",
          "Shifts left by 3",
          "Shifts up by 3"
        ],
        "explanation": "Replacing x with x − 3 moves the graph right by 3."
      },
      {
        "prompt": "If y = f(x) is shifted down by 2, what is the new equation?",
        "answer": "y = f(x) − 2",
        "options": [
          "y = f(x + 2)",
          "y = −2f(x)",
          "y = f(x) − 2",
          "y = f(x − 2)"
        ],
        "explanation": "Subtract 2 from every output to move the graph down."
      },
      {
        "prompt": "What does y = −f(x) do to y = f(x)?",
        "answer": "Reflects in the x-axis",
        "options": [
          "Reflects in the y-axis",
          "Shifts left by 1",
          "Reflects in y = x",
          "Reflects in the x-axis"
        ],
        "explanation": "Negating the outputs reverses their vertical sign."
      }
    ]
  },
  {
    "id": "inverse",
    "title": "Inverse operations and inverse functions",
    "resource": "maths-advanced/year-11/exponential-and-logarithmic-functions/logarithmic-functions.html#classroom-data-el-complete-logarithmic-functions-0",
    "questions": [
      {
        "prompt": "If y = 3x + 6, express x in terms of y.",
        "answer": "x = (y − 6)/3",
        "options": [
          "x = (y + 6)/3",
          "x = 3y − 6",
          "x = y/3 − 6",
          "x = (y − 6)/3"
        ],
        "explanation": "Subtract 6, then divide by 3."
      },
      {
        "prompt": "If f(x) = 2x − 7, what is its inverse function?",
        "answer": "f⁻¹(x) = (x + 7)/2",
        "options": [
          "f⁻¹(x) = (x + 7)/2",
          "f⁻¹(x) = (x − 7)/2",
          "f⁻¹(x) = 2x + 7",
          "f⁻¹(x) = 1/(2x − 7)"
        ],
        "explanation": "Undo subtracting 7 by adding 7, then undo multiplication by 2."
      },
      {
        "prompt": "If y = 5x − 4, express x in terms of y.",
        "answer": "x = (y + 4)/5",
        "options": [
          "x = y/5 + 4",
          "x = (y + 4)/5",
          "x = (y − 4)/5",
          "x = 5y + 4"
        ],
        "explanation": "Add 4, then divide by 5."
      },
      {
        "prompt": "If f(x) = 4x + 3, what is its inverse function?",
        "answer": "f⁻¹(x) = (x − 3)/4",
        "options": [
          "f⁻¹(x) = 4x − 3",
          "f⁻¹(x) = 1/(4x + 3)",
          "f⁻¹(x) = (x − 3)/4",
          "f⁻¹(x) = (x + 3)/4"
        ],
        "explanation": "Undo adding 3 by subtracting 3, then divide by 4."
      }
    ]
  },
  {
    "id": "exponential",
    "title": "Exponential equations and growth factors",
    "resource": "maths-advanced/year-11/exponential-and-logarithmic-functions/exponential-functions.html#classroom-data-el-complete-0",
    "questions": [
      {
        "prompt": "Solve 2ˣ = 32.",
        "answer": "x = 5",
        "options": [
          "x = 16",
          "x = 6",
          "x = 5",
          "x = 4"
        ],
        "explanation": "32 = 2⁵, so x = 5."
      },
      {
        "prompt": "A quantity is multiplied by 1.08 each year. What is its annual percentage increase?",
        "answer": "8%",
        "options": [
          "1.08%",
          "108%",
          "0.8%",
          "8%"
        ],
        "explanation": "1.08 = 1 + 0.08: the increase is 8%."
      },
      {
        "prompt": "Solve 3ˣ = 81.",
        "answer": "x = 4",
        "options": [
          "x = 4",
          "x = 3",
          "x = 27",
          "x = 5"
        ],
        "explanation": "81 = 3⁴, so x = 4."
      },
      {
        "prompt": "A quantity is multiplied by 0.93 each year. What is its annual percentage decrease?",
        "answer": "7%",
        "options": [
          "0.07%",
          "7%",
          "93%",
          "0.93%"
        ],
        "explanation": "0.93 = 1 − 0.07, so the decrease is 7%."
      }
    ]
  },
  {
    "id": "probability",
    "title": "Basic probability and complements",
    "resource": "year10-core/pro_notes.html",
    "questions": [
      {
        "prompt": "A fair die is rolled once. Find the probability of rolling a number greater than 4.",
        "answer": "1/3",
        "options": [
          "2/3",
          "1/3",
          "1/6",
          "1/2"
        ],
        "explanation": "There are two favourable outcomes (5, 6) out of six: 2/6 = 1/3."
      },
      {
        "prompt": "If P(A) = 0.35, find the probability that A does not occur.",
        "answer": "0.65",
        "options": [
          "1.35",
          "0.75",
          "0.65",
          "0.35"
        ],
        "explanation": "P(not A) = 1 − 0.35 = 0.65."
      },
      {
        "prompt": "One card is drawn uniformly from a set numbered 1–10. Find the probability of a multiple of 3.",
        "answer": "3/10",
        "options": [
          "1/3",
          "1/10",
          "7/10",
          "3/10"
        ],
        "explanation": "The favourable numbers are 3, 6 and 9, so 3 out of 10."
      },
      {
        "prompt": "If P(B) = 0.72, find P(not B).",
        "answer": "0.28",
        "options": [
          "0.28",
          "0.72",
          "1.72",
          "0.38"
        ],
        "explanation": "1 − 0.72 = 0.28."
      }
    ]
  },
  {
    "id": "counting",
    "title": "Counting outcomes and independent events",
    "resource": "year10-core/pro_notes.html",
    "questions": [
      {
        "prompt": "A meal has 3 choices of main and 4 choices of dessert. How many different main–dessert pairs?",
        "answer": "12",
        "options": [
          "12",
          "7",
          "24",
          "9"
        ],
        "explanation": "For each of the 3 mains there are 4 desserts: 3 × 4 = 12."
      },
      {
        "prompt": "Two fair coins are tossed independently. What is P(two heads)?",
        "answer": "1/4",
        "options": [
          "1",
          "1/4",
          "1/2",
          "3/4"
        ],
        "explanation": "Multiply probabilities: 1/2 × 1/2 = 1/4."
      },
      {
        "prompt": "There are 5 shirts and 3 pairs of trousers. How many different shirt–trouser outfits?",
        "answer": "15",
        "options": [
          "25",
          "10",
          "15",
          "8"
        ],
        "explanation": "5 × 3 = 15."
      },
      {
        "prompt": "A fair die is rolled and a fair coin tossed independently. What is P(6 and heads)?",
        "answer": "1/12",
        "options": [
          "1/6",
          "1/2",
          "2/7",
          "1/12"
        ],
        "explanation": "Multiply 1/6 × 1/2 = 1/12."
      }
    ]
  },
  {
    "id": "mean",
    "title": "Mean and weighted averages",
    "resource": "year10-core/dat_notes.html",
    "questions": [
      {
        "prompt": "Find the mean of 3, 6, 7, 12.",
        "answer": "7",
        "options": [
          "6.5",
          "28",
          "8",
          "7"
        ],
        "explanation": "Add 3 + 6 + 7 + 12 = 28, then divide by 4."
      },
      {
        "prompt": "Two students score 4 and three students score 8. Find the mean score.",
        "answer": "6.4",
        "options": [
          "6.4",
          "6",
          "5.2",
          "32"
        ],
        "explanation": "The total is 2 × 4 + 3 × 8 = 32. Divide by 5 to get 6.4."
      },
      {
        "prompt": "Find the mean of 2, 8, 10, 16.",
        "answer": "9",
        "options": [
          "8",
          "9",
          "10",
          "36"
        ],
        "explanation": "The sum is 36 and there are four values: 36/4 = 9."
      },
      {
        "prompt": "Three tickets cost $5 each and two tickets cost $10 each. Find the mean ticket price.",
        "answer": "$7",
        "options": [
          "$5",
          "$35",
          "$7",
          "$7.50"
        ],
        "explanation": "Total cost = $15 + $20 = $35. Divide by five tickets."
      }
    ]
  },
  {
    "id": "patterns",
    "title": "Arithmetic and geometric patterns",
    "resource": "year9_linear_relationships_notes.html",
    "questions": [
      {
        "prompt": "Find the next term: 4, 9, 14, 19, …",
        "answer": "24",
        "options": [
          "25",
          "29",
          "24",
          "23"
        ],
        "explanation": "The common difference is +5, so 19 + 5 = 24."
      },
      {
        "prompt": "Find the next term: 3, 6, 12, 24, …",
        "answer": "48",
        "options": [
          "36",
          "30",
          "27",
          "48"
        ],
        "explanation": "Each term is multiplied by 2, so 24 × 2 = 48."
      },
      {
        "prompt": "Find the next term: 21, 17, 13, 9, …",
        "answer": "5",
        "options": [
          "5",
          "4",
          "6",
          "1"
        ],
        "explanation": "The common difference is −4."
      },
      {
        "prompt": "Find the next term: 162, 54, 18, 6, …",
        "answer": "2",
        "options": [
          "1",
          "2",
          "3",
          "0"
        ],
        "explanation": "Each term is divided by 3, so the next term is 2."
      }
    ]
  },
  {
    "id": "ratios",
    "title": "Ratios and proportional reasoning",
    "resource": "year7_ratios_rates_notes.html",
    "questions": [
      {
        "prompt": "Simplify the ratio 18:30 fully.",
        "answer": "3:5",
        "options": [
          "9:10",
          "3:5",
          "5:3",
          "6:10"
        ],
        "explanation": "Divide both by their highest common factor, 6."
      },
      {
        "prompt": "A recipe uses 3 cups of flour for 2 cups of oats. How much flour is needed for 8 cups of oats?",
        "answer": "12 cups",
        "options": [
          "8 cups",
          "9 cups",
          "12 cups",
          "6 cups"
        ],
        "explanation": "The oats are multiplied by 4, so the flour is also multiplied by 4."
      },
      {
        "prompt": "Simplify the ratio 24:36 fully.",
        "answer": "2:3",
        "options": [
          "3:2",
          "4:6",
          "6:9",
          "2:3"
        ],
        "explanation": "Divide both by 12."
      },
      {
        "prompt": "A model uses a scale of 1:50. A model length of 6 cm represents what actual length?",
        "answer": "300 cm",
        "options": [
          "300 cm",
          "50 cm",
          "56 cm",
          "0.12 cm"
        ],
        "explanation": "Multiply the model length by 50: 6 × 50 = 300 cm."
      }
    ],
    "rescue": "maths-rescue.html#ratio"
  },
  {
    "id": "power-rule",
    "title": "Differentiating powers and polynomials",
    "resource": "maths-advanced/year-11/introduction-to-differentiation/calculations-with-the-derivative.html#classroom-data-id-calc-0",
    "questions": [
      {
        "prompt": "Differentiate y = 3x⁴.",
        "answer": "dy/dx = 12x³",
        "options": [
          "dy/dx = 12x³",
          "dy/dx = 3x³",
          "dy/dx = 12x⁴",
          "dy/dx = x³"
        ],
        "explanation": "Multiply by the exponent and reduce the exponent by 1."
      },
      {
        "prompt": "If f(x) = x³ − 5x + 2, find f′(x).",
        "answer": "3x² − 5",
        "options": [
          "3x² + 2",
          "3x² − 5",
          "3x² − 5x",
          "x² − 5"
        ],
        "explanation": "Differentiate each term: 3x² − 5 + 0."
      },
      {
        "prompt": "Differentiate y = 5x³.",
        "answer": "dy/dx = 15x²",
        "options": [
          "dy/dx = 15x³",
          "dy/dx = x²",
          "dy/dx = 15x²",
          "dy/dx = 5x²"
        ],
        "explanation": "5 × 3x² = 15x²."
      },
      {
        "prompt": "If f(x) = 2x⁴ + 3x − 7, find f′(x).",
        "answer": "8x³ + 3",
        "options": [
          "8x³ − 7",
          "2x³ + 3",
          "8x³ + 3x",
          "8x³ + 3"
        ],
        "explanation": "Differentiate term by term: 8x³ + 3 + 0."
      }
    ]
  },
  {
    "id": "derivative-sign",
    "title": "Interpreting derivative signs and stationary points",
    "resource": "maths-advanced/year-11/introduction-to-differentiation/graphical-applications-of-the-derivative.html#classroom-data-id-graph-1",
    "questions": [
      {
        "prompt": "If f′(x) > 0 throughout an interval, how does f behave there?",
        "answer": "Increasing",
        "options": [
          "Decreasing",
          "Constant",
          "Always negative",
          "Increasing"
        ],
        "explanation": "A positive derivative means the graph has positive gradient and is increasing."
      },
      {
        "prompt": "If f′ changes from negative to positive at a stationary point, what is the point?",
        "answer": "Local minimum",
        "options": [
          "Local minimum",
          "Local maximum",
          "Always a point of inflection",
          "Not a stationary point"
        ],
        "explanation": "The function decreases before the point and increases after it."
      },
      {
        "prompt": "If f′(x) < 0 throughout an interval, how does f behave there?",
        "answer": "Decreasing",
        "options": [
          "Always positive",
          "Decreasing",
          "Increasing",
          "Constant"
        ],
        "explanation": "A negative derivative means negative gradient and a decreasing function."
      },
      {
        "prompt": "If f′ changes from positive to negative at a stationary point, what is the point?",
        "answer": "Local maximum",
        "options": [
          "Always a point of inflection",
          "Not a stationary point",
          "Local maximum",
          "Local minimum"
        ],
        "explanation": "The function increases before the point and decreases after it."
      }
    ]
  },
  {
    "id": "area",
    "title": "Area of simple shapes",
    "resource": "year10-core/are_notes.html",
    "questions": [
      {
        "prompt": "Find the area of a triangle with base 10 cm and perpendicular height 6 cm.",
        "answer": "30 cm²",
        "options": [
          "16 cm²",
          "32 cm²",
          "30 cm²",
          "60 cm²"
        ],
        "explanation": "Area = 1/2 × 10 × 6 = 30 cm²."
      },
      {
        "prompt": "Find the area of a trapezium with parallel sides 4 m and 10 m and perpendicular height 3 m.",
        "answer": "21 m²",
        "options": [
          "42 m²",
          "30 m²",
          "14 m²",
          "21 m²"
        ],
        "explanation": "Area = (4 + 10)/2 × 3 = 21 m²."
      },
      {
        "prompt": "Find the area of a triangle with base 12 cm and perpendicular height 7 cm.",
        "answer": "42 cm²",
        "options": [
          "42 cm²",
          "84 cm²",
          "19 cm²",
          "38 cm²"
        ],
        "explanation": "Area = 1/2 × 12 × 7 = 42 cm²."
      },
      {
        "prompt": "Find the area of a trapezium with parallel sides 6 cm and 14 cm and perpendicular height 5 cm.",
        "answer": "50 cm²",
        "options": [
          "20 cm²",
          "50 cm²",
          "100 cm²",
          "70 cm²"
        ],
        "explanation": "Area = (6 + 14)/2 × 5 = 50 cm²."
      }
    ]
  },
  {
    "id": "percent",
    "title": "Percentage multipliers and change",
    "resource": "year9_financial_mathematics_notes.html",
    "questions": [
      {
        "prompt": "Increase $240 by 15%.",
        "answer": "$276",
        "options": [
          "$204",
          "$276",
          "$36",
          "$255"
        ],
        "explanation": "Multiply by 1.15: 240 × 1.15 = 276."
      },
      {
        "prompt": "A $500 item decreases in value by 12%. What is the new value?",
        "answer": "$440",
        "options": [
          "$488",
          "$560",
          "$440",
          "$60"
        ],
        "explanation": "Multiply by 0.88: 500 × 0.88 = 440."
      },
      {
        "prompt": "Increase $320 by 25%.",
        "answer": "$400",
        "options": [
          "$80",
          "$345",
          "$240",
          "$400"
        ],
        "explanation": "Multiply by 1.25: 320 × 1.25 = 400."
      },
      {
        "prompt": "A $750 item is discounted by 20%. What is the new price?",
        "answer": "$600",
        "options": [
          "$600",
          "$150",
          "$730",
          "$900"
        ],
        "explanation": "Multiply by 0.80: 750 × 0.80 = 600."
      }
    ],
    "rescue": "maths-rescue.html#percentages/of-amount"
  },
  {
    "id": "compound",
    "title": "Repeated growth and compound interest",
    "resource": "year10-core/fin_notes.html",
    "questions": [
      {
        "prompt": "Which expression gives the balance after $1,000 earns 5% interest per year, compounded annually for 3 years?",
        "answer": "$1,000 × 1.05³",
        "options": [
          "$1,000 × 1.05³",
          "$1,000 × 0.05³",
          "$1,000 × 1.15",
          "$1,000 × 1.05 × 3"
        ],
        "explanation": "Apply the multiplier 1.05 once per year: three multiplications."
      },
      {
        "prompt": "$200 grows by 10% each year for two years. What is its value?",
        "answer": "$242",
        "options": [
          "$244",
          "$242",
          "$240",
          "$220"
        ],
        "explanation": "200 × 1.10² = 242."
      },
      {
        "prompt": "Which expression gives the value after $8,000 depreciates by 6% per year for 4 years?",
        "answer": "$8,000 × 0.94⁴",
        "options": [
          "$8,000 × 1.06⁴",
          "$8,000 × 0.76",
          "$8,000 × 0.94⁴",
          "$8,000 × 0.06⁴"
        ],
        "explanation": "Apply the depreciation factor 0.94 four times."
      },
      {
        "prompt": "$500 grows by 20% each year for two years. What is its value?",
        "answer": "$720",
        "options": [
          "$700",
          "$600",
          "$740",
          "$720"
        ],
        "explanation": "500 × 1.20² = 720."
      }
    ]
  },
  {
    "id": "chain-rule",
    "title": "Chain and product rule",
    "resource": "maths-advanced/year-11/introduction-to-differentiation/calculations-with-the-derivative.html#classroom-data-id-calc-5",
    "questions": [
      {
        "prompt": "Differentiate y = (2x + 1)³.",
        "answer": "dy/dx = 6(2x + 1)²",
        "options": [
          "dy/dx = 3(2x + 1)²",
          "dy/dx = 6(2x + 1)³",
          "dy/dx = 3(2x + 1)",
          "dy/dx = 6(2x + 1)²"
        ],
        "explanation": "Outer derivative: 3(2x + 1)². Multiply by the inner derivative 2."
      },
      {
        "prompt": "Differentiate y = x²(x + 3).",
        "answer": "dy/dx = 3x² + 6x",
        "options": [
          "dy/dx = 3x² + 6x",
          "dy/dx = 2x(x + 3)",
          "dy/dx = 2x",
          "dy/dx = 3x² + 3"
        ],
        "explanation": "Expand first: x³ + 3x². Differentiate: 3x² + 6x. Equivalently, use the product rule."
      },
      {
        "prompt": "Differentiate y = (3x − 2)⁴.",
        "answer": "dy/dx = 12(3x − 2)³",
        "options": [
          "dy/dx = 4(3x − 2)",
          "dy/dx = 12(3x − 2)³",
          "dy/dx = 4(3x − 2)³",
          "dy/dx = 12(3x − 2)⁴"
        ],
        "explanation": "Differentiate the outer power and multiply by 3, the inner derivative."
      },
      {
        "prompt": "Differentiate y = x(x² − 4).",
        "answer": "dy/dx = 3x² − 4",
        "options": [
          "dy/dx = x² − 4",
          "dy/dx = 3x²",
          "dy/dx = 3x² − 4",
          "dy/dx = 2x²"
        ],
        "explanation": "Expand to x³ − 4x, then differentiate to obtain 3x² − 4."
      }
    ]
  },
  {
    "id": "logs",
    "title": "Logarithms as inverse powers",
    "resource": "maths-advanced/year-11/exponential-and-logarithmic-functions/logarithmic-functions.html#classroom-data-el-complete-logarithmic-functions-1",
    "questions": [
      {
        "prompt": "Evaluate log₂ 32.",
        "answer": "5",
        "options": [
          "16",
          "8",
          "5",
          "4"
        ],
        "explanation": "Since 2⁵ = 32, log₂ 32 = 5."
      },
      {
        "prompt": "For positive x and y, simplify ln x + ln y.",
        "answer": "ln(xy)",
        "options": [
          "ln(x + y)",
          "ln(x/y)",
          "(ln x)(ln y)",
          "ln(xy)"
        ],
        "explanation": "The sum of logarithms with the same base equals the logarithm of the product."
      },
      {
        "prompt": "Evaluate log₃ 81.",
        "answer": "4",
        "options": [
          "4",
          "3",
          "27",
          "9"
        ],
        "explanation": "Since 3⁴ = 81, log₃ 81 = 4."
      },
      {
        "prompt": "For positive a and b, simplify ln a − ln b.",
        "answer": "ln(a/b)",
        "options": [
          "(ln a)/(ln b)",
          "ln(a/b)",
          "ln(a − b)",
          "ln(ab)"
        ],
        "explanation": "The difference of logarithms with the same base is the logarithm of the quotient."
      }
    ]
  }
];
export const topics = [
  {
    "id": "year11_advanced_working-with-functions",
    "year": 11,
    "title": "Working with functions",
    "href": "year11_advanced_working-with-functions_hub.html",
    "skills": [
      "expand",
      "linear-equations",
      "factorise",
      "gradient"
    ]
  },
  {
    "id": "year11_advanced_trigonometry-and-measure-of-angles",
    "year": 11,
    "title": "Trigonometry and measure of angles",
    "href": "year11_advanced_trigonometry-and-measure-of-angles_hub.html",
    "skills": [
      "pythagoras",
      "right-trig",
      "angles",
      "ratios"
    ]
  },
  {
    "id": "year11_advanced_trigonometric-identities-and-equations",
    "year": 11,
    "title": "Trigonometric identities and equations",
    "href": "year11_advanced_trigonometric-identities-and-equations_hub.html",
    "skills": [
      "expand",
      "fractions",
      "right-trig",
      "unit-circle",
      "radians"
    ]
  },
  {
    "id": "year11_advanced_graph-transformations",
    "year": 11,
    "title": "Graph transformations",
    "href": "year11_advanced_graph-transformations_hub.html",
    "skills": [
      "gradient",
      "substitute",
      "quadratic-graphs",
      "domain"
    ]
  },
  {
    "id": "year11_advanced_introduction-to-differentiation",
    "year": 11,
    "title": "Introduction to differentiation",
    "href": "year11_advanced_introduction-to-differentiation_hub.html",
    "skills": [
      "expand",
      "indices",
      "gradient",
      "substitute"
    ]
  },
  {
    "id": "year11_advanced_exponential-and-logarithmic-functions",
    "year": 11,
    "title": "Exponential and logarithmic functions",
    "href": "year11_advanced_exponential-and-logarithmic-functions_hub.html",
    "skills": [
      "indices",
      "roots",
      "linear-equations",
      "exponential"
    ]
  },
  {
    "id": "year11_advanced_probability-and-data",
    "year": 11,
    "title": "Probability and data",
    "href": "year11_advanced_probability-and-data_hub.html",
    "skills": [
      "fractions",
      "probability",
      "counting",
      "mean"
    ]
  },
  {
    "id": "year12_advanced_further-graph-transformations-and-modelling",
    "year": 12,
    "title": "Further graph transformations and modelling",
    "href": "year12_advanced_further-graph-transformations-and-modelling_hub.html",
    "skills": [
      "transform",
      "substitute",
      "domain",
      "inverse"
    ]
  },
  {
    "id": "year12_advanced_sequences-and-series",
    "year": 12,
    "title": "Sequences and series",
    "href": "year12_advanced_sequences-and-series_hub.html",
    "skills": [
      "patterns",
      "indices",
      "ratios",
      "linear-equations"
    ]
  },
  {
    "id": "year12_advanced_differential-calculus",
    "year": 12,
    "title": "Differential calculus",
    "href": "year12_advanced_differential-calculus_hub.html",
    "skills": [
      "power-rule",
      "chain-rule",
      "indices",
      "radians",
      "logs"
    ]
  },
  {
    "id": "year12_advanced_integral-calculus",
    "year": 12,
    "title": "Integral calculus",
    "href": "year12_advanced_integral-calculus_hub.html",
    "skills": [
      "power-rule",
      "indices",
      "area",
      "fractions"
    ]
  },
  {
    "id": "year12_advanced_applications-of-calculus",
    "year": 12,
    "title": "Applications of calculus",
    "href": "year12_advanced_applications-of-calculus_hub.html",
    "skills": [
      "power-rule",
      "chain-rule",
      "derivative-sign",
      "factorise",
      "substitute"
    ]
  },
  {
    "id": "year12_advanced_random-variables",
    "year": 12,
    "title": "Random variables",
    "href": "year12_advanced_random-variables_hub.html",
    "skills": [
      "probability",
      "counting",
      "mean",
      "fractions"
    ]
  },
  {
    "id": "year12_advanced_financial-mathematics",
    "year": 12,
    "title": "Financial Mathematics",
    "href": "year12_advanced_financial-mathematics_hub.html",
    "skills": [
      "percent",
      "compound",
      "indices",
      "linear-equations",
      "logs"
    ]
  }
];
