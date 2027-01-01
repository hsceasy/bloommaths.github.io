export const topics = [
  {
    "id": "place-value",
    "title": "Reading numbers",
    "description": "Place value, rounding and comparing decimals.",
    "href": "year7_fdp_notes.html",
    "lessons": [
      {
        "id": "whole-numbers",
        "title": "Place value in whole numbers",
        "idea": "A digit's place tells you its value. Starting at the right: ones, tens, hundreds, thousands, ten thousands and so on. Commas separate groups of three digits.",
        "example": "What is the value of the 6 in 364,205?",
        "steps": [
          "Count from the right: 5 ones, 0 tens, 2 hundreds, 4 thousands, 6 ten thousands.",
          "6 × 10,000 = 60,000."
        ],
        "questions": [
          {
            "prompt": "What is the value of the 7 in 572,418?",
            "answer": "70,000",
            "options": [
              "70,000",
              "7,000",
              "700",
              "700,000"
            ],
            "explanation": "The 7 is in the ten thousands place: 7 × 10,000 = 70,000."
          },
          {
            "prompt": "Which number is greatest?",
            "answer": "503,010",
            "options": [
              "500,310",
              "503,010",
              "503,001",
              "350,100"
            ],
            "explanation": "Compare from the left. The first two have 503 thousands, but 010 is greater than 001."
          },
          {
            "prompt": "Round 48,762 to the nearest thousand.",
            "answer": "49,000",
            "options": [
              "48,800",
              "50,000",
              "49,000",
              "48,000"
            ],
            "explanation": "The hundreds digit is 7, so round 48 thousands up to 49 thousands."
          }
        ]
      },
      {
        "id": "decimal-place",
        "title": "Decimal place value",
        "idea": "The first place after the decimal point is tenths, then hundredths, then thousandths. Trailing zeros do not change a decimal's value.",
        "example": "Which is greater: 0.7 or 0.68?",
        "steps": [
          "Write both to two decimal places: 0.70 and 0.68.",
          "70 hundredths is greater than 68 hundredths, so 0.7 is greater."
        ],
        "questions": [
          {
            "prompt": "Which digit is in the hundredths place in 3.482?",
            "answer": "8",
            "options": [
              "4",
              "2",
              "3",
              "8"
            ],
            "explanation": "4 is tenths, 8 is hundredths and 2 is thousandths."
          },
          {
            "prompt": "Which is greatest?",
            "answer": "0.9",
            "options": [
              "0.9",
              "0.84",
              "0.089",
              "0.809"
            ],
            "explanation": "Write them to three decimal places. 0.900 is larger than 0.840, 0.089 and 0.809."
          },
          {
            "prompt": "Round 6.347 to two decimal places.",
            "answer": "6.35",
            "options": [
              "6.4",
              "6.35",
              "6.34",
              "6.3"
            ],
            "explanation": "The thousandths digit is 7, so the hundredths digit rounds up from 4 to 5."
          }
        ]
      }
    ],
    "check": {
      "prompt": "Which number has a value of 5,000 in the thousands place?",
      "answer": "25,413",
      "options": [
        "52,413",
        "24,513",
        "24,153",
        "25,413"
      ],
      "explanation": "In 25,413 the digit 5 is in the thousands place."
    }
  },
  {
    "id": "multiplication",
    "title": "Multiplication and division",
    "description": "Times tables, equal groups and using inverse operations.",
    "href": "year7_integers_notes.html",
    "lessons": [
      {
        "id": "equal-groups",
        "title": "Multiplication as equal groups",
        "idea": "Multiplication means finding the total in equal-sized groups. The factors are the numbers being multiplied; the product is the result.",
        "example": "A tray has 7 rows of 8 seedlings. How many seedlings?",
        "steps": [
          "There are 7 equal groups of 8.",
          "7 × 8 = 56 seedlings.",
          "If you know 5 × 8 = 40 and 2 × 8 = 16, add them to make 56."
        ],
        "questions": [
          {
            "prompt": "6 packets hold 9 pencils each. How many pencils?",
            "answer": "54",
            "options": [
              "45",
              "63",
              "15",
              "54"
            ],
            "explanation": "6 × 9 = 54. Think 5 × 9 + 9."
          },
          {
            "prompt": "Which calculation represents 4 groups of 12?",
            "answer": "4 × 12",
            "options": [
              "4 × 12",
              "12 + 4",
              "12 ÷ 4",
              "4 + 4 + 4"
            ],
            "explanation": "Multiply the number of groups by the amount in each group."
          },
          {
            "prompt": "Find 14 × 6.",
            "answer": "84",
            "options": [
              "90",
              "84",
              "74",
              "64"
            ],
            "explanation": "Split 14 into 10 and 4: 10 × 6 + 4 × 6 = 60 + 24 = 84."
          }
        ]
      },
      {
        "id": "division",
        "title": "Division and inverse facts",
        "idea": "Division can mean sharing equally or finding how many equal groups fit. Multiplication and division undo one another (inverse operations).",
        "example": "Share 72 stickers equally among 8 students.",
        "steps": [
          "We need 72 ÷ 8.",
          "Think: 8 × what number = 72?",
          "8 × 9 = 72, so each student gets 9 stickers."
        ],
        "questions": [
          {
            "prompt": "Find 63 ÷ 7.",
            "answer": "9",
            "options": [
              "7",
              "56",
              "9",
              "8"
            ],
            "explanation": "7 × 9 = 63."
          },
          {
            "prompt": "45 biscuits are packed into bags of 5. How many bags?",
            "answer": "9",
            "options": [
              "5",
              "40",
              "225",
              "9"
            ],
            "explanation": "Find the number of groups of 5: 45 ÷ 5 = 9."
          },
          {
            "prompt": "A box holds 8 books. What is the smallest number of boxes needed for 35 books?",
            "answer": "5",
            "options": [
              "5",
              "4",
              "3",
              "6"
            ],
            "explanation": "4 boxes hold 32 books. One more box is needed for the remaining 3."
          }
        ]
      }
    ],
    "check": {
      "prompt": "A total of 56 tiles are arranged in rows of 7. How many rows?",
      "answer": "8",
      "options": [
        "9",
        "49",
        "8",
        "7"
      ],
      "explanation": "56 ÷ 7 = 8 because 8 × 7 = 56."
    }
  },
  {
    "id": "integers",
    "title": "Negative numbers",
    "description": "Understanding the number line and signs in calculations.",
    "href": "year7_integers_notes.html",
    "lessons": [
      {
        "id": "number-line",
        "title": "Ordering and adding integers",
        "idea": "Integers are whole numbers, their negatives and zero. On a number line, values increase to the right. Adding a negative means move left.",
        "example": "Find −3 + 7.",
        "steps": [
          "Start at −3 on the number line.",
          "Move 7 steps to the right.",
          "Land on 4, so −3 + 7 = 4."
        ],
        "questions": [
          {
            "prompt": "Which temperature is coldest?",
            "answer": "−8°C",
            "options": [
              "0°C",
              "3°C",
              "−8°C",
              "−2°C"
            ],
            "explanation": "−8 is farthest left on the number line."
          },
          {
            "prompt": "Find −5 + 3.",
            "answer": "−2",
            "options": [
              "2",
              "−8",
              "8",
              "−2"
            ],
            "explanation": "Start at −5 and move 3 steps right."
          },
          {
            "prompt": "The temperature is 2°C and falls by 6°C. What is it now?",
            "answer": "−4°C",
            "options": [
              "−4°C",
              "4°C",
              "−8°C",
              "8°C"
            ],
            "explanation": "2 − 6 = −4."
          }
        ]
      },
      {
        "id": "negative-operations",
        "title": "Subtracting, multiplying and dividing negatives",
        "idea": "Subtracting a negative is equivalent to adding its opposite. For multiplication and division: same signs give a positive result; different signs give a negative result.",
        "example": "Find −4 − (−6) and −4 × 6.",
        "steps": [
          "For subtraction, −4 − (−6) = −4 + 6 = 2.",
          "For multiplication, signs differ, so the result is negative.",
          "4 × 6 = 24, therefore −4 × 6 = −24."
        ],
        "questions": [
          {
            "prompt": "Find 5 − (−3).",
            "answer": "8",
            "options": [
              "−8",
              "8",
              "2",
              "−2"
            ],
            "explanation": "Subtracting −3 means adding 3: 5 + 3 = 8."
          },
          {
            "prompt": "Find (−7) × (−4).",
            "answer": "28",
            "options": [
              "11",
              "−11",
              "28",
              "−28"
            ],
            "explanation": "The signs are the same; 7 × 4 = 28 and the result is positive."
          },
          {
            "prompt": "Find 36 ÷ (−9).",
            "answer": "−4",
            "options": [
              "4",
              "−27",
              "−324",
              "−4"
            ],
            "explanation": "The signs differ and 36 ÷ 9 = 4, so the answer is −4."
          }
        ]
      }
    ],
    "check": {
      "prompt": "Find −6 + 9.",
      "answer": "3",
      "options": [
        "15",
        "3",
        "−3",
        "−15"
      ],
      "explanation": "Move 9 places right from −6; you reach 3."
    }
  },
  {
    "id": "order",
    "title": "Order of operations",
    "description": "Knowing which part of a calculation to do first.",
    "href": "year7_integers_notes.html",
    "lessons": [
      {
        "id": "priority",
        "title": "Brackets and multiplication first",
        "idea": "Calculate brackets first, then powers. Multiplication and division come before addition and subtraction. Multiplication and division have equal priority; addition and subtraction have equal priority. Work left to right within each pair.",
        "example": "Find 5 + 3 × 4.",
        "steps": [
          "There are no brackets or powers.",
          "Calculate multiplication first: 3 × 4 = 12.",
          "Then add: 5 + 12 = 17."
        ],
        "questions": [
          {
            "prompt": "Find 18 − 2 × 5.",
            "answer": "8",
            "options": [
              "−8",
              "8",
              "80",
              "16"
            ],
            "explanation": "2 × 5 = 10 first; then 18 − 10 = 8."
          },
          {
            "prompt": "Find (7 + 5) ÷ 3.",
            "answer": "4",
            "options": [
              "7",
              "36",
              "4",
              "9"
            ],
            "explanation": "Brackets first: 7 + 5 = 12. Divide by 3."
          },
          {
            "prompt": "Find 2 + 3².",
            "answer": "11",
            "options": [
              "25",
              "8",
              "13",
              "11"
            ],
            "explanation": "Calculate the power first: 3² = 9. Then 2 + 9 = 11."
          }
        ]
      },
      {
        "id": "left-to-right",
        "title": "Equal priority: work left to right",
        "idea": "When two operations have equal priority, work through them from left to right, unless brackets change the order.",
        "example": "Find 24 ÷ 6 × 2.",
        "steps": [
          "Division and multiplication have equal priority.",
          "Work left to right: 24 ÷ 6 = 4.",
          "Then 4 × 2 = 8."
        ],
        "questions": [
          {
            "prompt": "Find 30 ÷ 5 × 3.",
            "answer": "18",
            "options": [
              "18",
              "2",
              "6",
              "90"
            ],
            "explanation": "Divide first because it is on the left: 30 ÷ 5 = 6, then multiply by 3."
          },
          {
            "prompt": "Find 14 − 8 + 2.",
            "answer": "8",
            "options": [
              "−4",
              "8",
              "4",
              "24"
            ],
            "explanation": "Work left to right: 14 − 8 = 6, then +2 = 8."
          },
          {
            "prompt": "Find 20 − (6 + 2) × 2.",
            "answer": "4",
            "options": [
              "16",
              "28",
              "4",
              "24"
            ],
            "explanation": "Brackets: 8. Multiply: 16. Subtract: 20 − 16 = 4."
          }
        ]
      }
    ],
    "check": {
      "prompt": "Find 4 + 6 ÷ 2.",
      "answer": "7",
      "options": [
        "7",
        "5",
        "10",
        "8"
      ],
      "explanation": "Division before addition: 6 ÷ 2 = 3; 4 + 3 = 7."
    }
  },
  {
    "id": "fractions",
    "title": "Fractions",
    "description": "Equivalent fractions, common denominators and fraction operations.",
    "href": "year7_fdp_notes.html",
    "lessons": [
      {
        "id": "equivalent",
        "title": "What fractions mean",
        "idea": "The denominator (bottom) tells us how many equal parts make a whole. The numerator (top) tells us how many of those parts we have. Multiply or divide both by the same nonzero number to make an equivalent fraction.",
        "example": "Simplify 6/8.",
        "steps": [
          "Both 6 and 8 can be divided by 2.",
          "6 ÷ 2 = 3 and 8 ÷ 2 = 4.",
          "6/8 = 3/4. The amount has not changed."
        ],
        "questions": [
          {
            "prompt": "Which fraction is equal to 2/3?",
            "answer": "8/12",
            "options": [
              "8/12",
              "4/9",
              "3/4",
              "6/8"
            ],
            "explanation": "Multiply both 2 and 3 by 4: 8/12."
          },
          {
            "prompt": "Simplify 12/18 fully.",
            "answer": "2/3",
            "options": [
              "1/2",
              "2/3",
              "6/9",
              "3/4"
            ],
            "explanation": "Divide both the numerator and denominator by 6. 6/9 is equivalent but not fully simplified."
          },
          {
            "prompt": "Which fraction is larger?",
            "answer": "5/8",
            "options": [
              "They are equal",
              "Cannot compare them",
              "5/8",
              "1/2"
            ],
            "explanation": "1/2 = 4/8. Since 5 eighths is more than 4 eighths, 5/8 is larger."
          }
        ]
      },
      {
        "id": "add-subtract",
        "title": "Adding and subtracting fractions",
        "idea": "To add or subtract fractions, first write them with a common denominator (equal-sized parts). Then add or subtract the numerators, keeping the denominator unchanged.",
        "example": "Find 1/3 + 1/4.",
        "steps": [
          "A common denominator is 12.",
          "1/3 = 4/12 and 1/4 = 3/12.",
          "4/12 + 3/12 = 7/12."
        ],
        "questions": [
          {
            "prompt": "Find 2/7 + 3/7.",
            "answer": "5/7",
            "options": [
              "5/14",
              "6/7",
              "1/7",
              "5/7"
            ],
            "explanation": "The pieces are already sevenths. Add 2 + 3 = 5 and keep 7."
          },
          {
            "prompt": "Find 3/4 − 1/6.",
            "answer": "7/12",
            "options": [
              "7/12",
              "2/2",
              "2/10",
              "1/2"
            ],
            "explanation": "Use twelfths: 9/12 − 2/12 = 7/12."
          },
          {
            "prompt": "Find 2/5 + 1/2, in simplest form.",
            "answer": "9/10",
            "options": [
              "4/5",
              "9/10",
              "3/7",
              "3/10"
            ],
            "explanation": "2/5 = 4/10 and 1/2 = 5/10. Add to get 9/10."
          }
        ]
      },
      {
        "id": "multiply-divide",
        "title": "Multiplying and dividing fractions",
        "idea": "To multiply fractions, multiply numerators and denominators, then simplify. To divide by a nonzero fraction, multiply by its reciprocal (the fraction turned upside down).",
        "example": "Find 2/3 ÷ 4/5.",
        "steps": [
          "The reciprocal of 4/5 is 5/4.",
          "2/3 × 5/4 = 10/12.",
          "Simplify to 5/6."
        ],
        "questions": [
          {
            "prompt": "Find 2/3 of 18.",
            "answer": "12",
            "options": [
              "9",
              "27",
              "12",
              "6"
            ],
            "explanation": "Divide 18 by 3 to get 6, then multiply by 2."
          },
          {
            "prompt": "Find 3/5 × 5/6 in simplest form.",
            "answer": "1/2",
            "options": [
              "8/11",
              "3/6",
              "15/11",
              "1/2"
            ],
            "explanation": "Multiply: 15/30 = 1/2. 3/6 is equivalent but not simplest form."
          },
          {
            "prompt": "Find 3/4 ÷ 1/2.",
            "answer": "3/2",
            "options": [
              "3/2",
              "3/8",
              "2/3",
              "1/2"
            ],
            "explanation": "Multiply by the reciprocal of 1/2: 3/4 × 2 = 6/4 = 3/2."
          }
        ]
      }
    ],
    "check": {
      "prompt": "Find 1/2 + 1/3.",
      "answer": "5/6",
      "options": [
        "2/5",
        "2/6",
        "1/5",
        "5/6"
      ],
      "explanation": "Use sixths: 3/6 + 2/6 = 5/6."
    }
  },
  {
    "id": "percentages",
    "title": "Decimals and percentages",
    "description": "Converting between forms and calculating percentage amounts.",
    "href": "year7_fdp_notes.html",
    "lessons": [
      {
        "id": "convert",
        "title": "Fractions, decimals and percentages",
        "idea": "Percent means out of 100. To turn a decimal into a percentage, multiply by 100 and add the % sign. To turn a percentage into a decimal, divide by 100.",
        "example": "Write 0.35 as a percentage and a fraction.",
        "steps": [
          "0.35 × 100 = 35, so the percentage is 35%.",
          "0.35 means 35 hundredths, or 35/100.",
          "Simplify 35/100 to 7/20."
        ],
        "questions": [
          {
            "prompt": "Write 0.08 as a percentage.",
            "answer": "8%",
            "options": [
              "0.8%",
              "0.08%",
              "8%",
              "80%"
            ],
            "explanation": "Multiply by 100: 0.08 × 100 = 8."
          },
          {
            "prompt": "Write 125% as a decimal.",
            "answer": "1.25",
            "options": [
              "0.125",
              "12.5",
              "125",
              "1.25"
            ],
            "explanation": "Divide 125 by 100."
          },
          {
            "prompt": "Which percentage is equivalent to 3/4?",
            "answer": "75%",
            "options": [
              "75%",
              "34%",
              "25%",
              "7%"
            ],
            "explanation": "3 ÷ 4 = 0.75, and 0.75 × 100 = 75%."
          }
        ]
      },
      {
        "id": "of-amount",
        "title": "Finding percentages of amounts",
        "idea": "To find a percentage of an amount, convert the percentage to a decimal and multiply. For a discount, subtract the discount amount from the original price.",
        "example": "A $60 jacket is discounted by 15%. Find the sale price.",
        "steps": [
          "15% = 0.15.",
          "Discount: 0.15 × $60 = $9.",
          "Sale price: $60 − $9 = $51."
        ],
        "questions": [
          {
            "prompt": "Find 30% of 90.",
            "answer": "27",
            "options": [
              "60",
              "27",
              "30",
              "3"
            ],
            "explanation": "0.30 × 90 = 27."
          },
          {
            "prompt": "A $45 bag is 20% off. What is the sale price?",
            "answer": "$36",
            "options": [
              "$35",
              "$54",
              "$36",
              "$9"
            ],
            "explanation": "20% of $45 is $9. Subtract $9 to get $36."
          },
          {
            "prompt": "A value of 80 increases by 25%. What is the new value?",
            "answer": "100",
            "options": [
              "20",
              "105",
              "60",
              "100"
            ],
            "explanation": "25% of 80 is 20. Add this increase to 80."
          }
        ]
      }
    ],
    "check": {
      "prompt": "What is 15% of 200?",
      "answer": "30",
      "options": [
        "170",
        "30",
        "15",
        "3"
      ],
      "explanation": "0.15 × 200 = 30."
    }
  },
  {
    "id": "ratio",
    "title": "Ratios and rates",
    "description": "Comparing quantities and finding a unit amount.",
    "href": "year7_ratios_rates_notes.html",
    "lessons": [
      {
        "id": "ratios",
        "title": "Simplifying ratios and sharing",
        "idea": "A ratio compares amounts in a stated order. Simplify by dividing every part by the same common factor. To share a total in a ratio, add the parts first.",
        "example": "Share 30 counters in the ratio 2:3.",
        "steps": [
          "There are 2 + 3 = 5 equal parts.",
          "Each part is worth 30 ÷ 5 = 6 counters.",
          "The shares are 2 × 6 = 12 and 3 × 6 = 18."
        ],
        "questions": [
          {
            "prompt": "Simplify the ratio 18:24.",
            "answer": "3:4",
            "options": [
              "6:8",
              "3:4",
              "4:3",
              "9:24"
            ],
            "explanation": "Divide both numbers by 6. 6:8 is equivalent but not fully simplified."
          },
          {
            "prompt": "Red to blue beads are in the ratio 3:2. There are 25 beads. How many are red?",
            "answer": "15",
            "options": [
              "3",
              "5",
              "15",
              "10"
            ],
            "explanation": "There are 5 parts. Each is 25 ÷ 5 = 5, so red is 3 × 5 = 15."
          },
          {
            "prompt": "A recipe uses 2 cups of flour to 3 cups of oats. How many cups of oats for 6 cups of flour?",
            "answer": "9",
            "options": [
              "4",
              "7",
              "12",
              "9"
            ],
            "explanation": "The flour is multiplied by 3, so multiply the oats by 3 as well."
          }
        ]
      },
      {
        "id": "rates",
        "title": "Unit rates",
        "idea": "A rate compares quantities with different units, such as dollars per kilogram. A unit rate tells us the amount for one unit. Divide to find the amount per one.",
        "example": "Four notebooks cost $14. Find the cost per notebook.",
        "steps": [
          "Divide total cost by the number of notebooks.",
          "$14 ÷ 4 = $3.50 per notebook."
        ],
        "questions": [
          {
            "prompt": "Six oranges cost $4.80. What is the cost per orange?",
            "answer": "$0.80",
            "options": [
              "$0.80",
              "$0.60",
              "$1.20",
              "$28.80"
            ],
            "explanation": "4.80 ÷ 6 = 0.80."
          },
          {
            "prompt": "A cyclist travels 42 km in 3 hours at a constant speed. How far in 1 hour?",
            "answer": "14 km",
            "options": [
              "21 km",
              "14 km",
              "39 km",
              "126 km"
            ],
            "explanation": "42 ÷ 3 = 14 km per hour."
          },
          {
            "prompt": "Which pack is cheaper per pen?",
            "answer": "5 pens for $6",
            "options": [
              "They cost the same per pen",
              "Cannot compare",
              "5 pens for $6",
              "3 pens for $4.20"
            ],
            "explanation": "The first pack is $1.20 per pen, the second is $1.40 per pen."
          }
        ]
      }
    ],
    "check": {
      "prompt": "Simplify 12:20 fully.",
      "answer": "3:5",
      "options": [
        "3:5",
        "5:3",
        "6:10",
        "2:5"
      ],
      "explanation": "Divide each part by 4."
    }
  },
  {
    "id": "algebra",
    "title": "Algebraic expressions",
    "description": "Understanding letters in maths, collecting like terms and expanding.",
    "href": "year7_algebraic_techniques_notes.html",
    "lessons": [
      {
        "id": "expressions",
        "title": "Letters, substitution and like terms",
        "idea": "A variable is a letter representing a number. A coefficient is the number multiplying a variable. Like terms have the same variable parts; combine their coefficients.",
        "example": "Simplify 4x + 3 − x + 2.",
        "steps": [
          "Group like terms: 4x − x and 3 + 2.",
          "4x − x = 3x; 3 + 2 = 5.",
          "The simplified expression is 3x + 5."
        ],
        "questions": [
          {
            "prompt": "Which expression means 5 more than twice n?",
            "answer": "2n + 5",
            "options": [
              "2n + 5",
              "5n + 2",
              "2(n + 5)",
              "n + 7"
            ],
            "explanation": "Twice n is 2n. Add 5."
          },
          {
            "prompt": "Simplify 7a − 2a + 4.",
            "answer": "5a + 4",
            "options": [
              "5a + 2",
              "5a + 4",
              "9a + 4",
              "9a"
            ],
            "explanation": "7a − 2a = 5a; the constant 4 stays separate."
          },
          {
            "prompt": "Find 3x − 2 when x = 5.",
            "answer": "13",
            "options": [
              "15",
              "−7",
              "13",
              "11"
            ],
            "explanation": "Substitute 5: 3 × 5 − 2 = 15 − 2 = 13."
          }
        ]
      },
      {
        "id": "expand",
        "title": "Expanding brackets",
        "idea": "The distributive law says to multiply the outside factor by every term inside the brackets. Watch signs carefully.",
        "example": "Expand −2(3x − 4).",
        "steps": [
          "Multiply −2 by 3x: −6x.",
          "Multiply −2 by −4: +8.",
          "Combine: −6x + 8."
        ],
        "questions": [
          {
            "prompt": "Expand 4(x + 3).",
            "answer": "4x + 12",
            "options": [
              "4x + 3",
              "x + 12",
              "7x",
              "4x + 12"
            ],
            "explanation": "Multiply both x and 3 by 4."
          },
          {
            "prompt": "Expand −3(2y + 5).",
            "answer": "−6y − 15",
            "options": [
              "−6y − 15",
              "−6y + 15",
              "6y − 15",
              "−6y + 5"
            ],
            "explanation": "−3 × 2y = −6y and −3 × 5 = −15."
          },
          {
            "prompt": "Expand and simplify 2(x + 4) + x.",
            "answer": "3x + 8",
            "options": [
              "2x + 9",
              "3x + 8",
              "2x + 8",
              "3x + 4"
            ],
            "explanation": "Expand to 2x + 8 + x. Collect the x terms."
          }
        ]
      }
    ],
    "check": {
      "prompt": "Simplify 3p + 5p − 2.",
      "answer": "8p − 2",
      "options": [
        "6p",
        "8p",
        "8p + 2",
        "8p − 2"
      ],
      "explanation": "3p + 5p = 8p. Keep the constant −2 separate."
    }
  },
  {
    "id": "equations",
    "title": "Solving equations",
    "description": "Undoing operations and keeping both sides balanced.",
    "href": "year7_equations_notes.html",
    "lessons": [
      {
        "id": "one-step",
        "title": "One-step equations",
        "idea": "An equation says that two expressions are equal. To find the unknown, undo the operation by doing the same thing to both sides.",
        "example": "Solve x − 7 = 12.",
        "steps": [
          "Undo subtracting 7 by adding 7 to both sides.",
          "x − 7 + 7 = 12 + 7.",
          "x = 19. Check: 19 − 7 = 12."
        ],
        "questions": [
          {
            "prompt": "Solve x + 8 = 21.",
            "answer": "13",
            "options": [
              "29",
              "−13",
              "12",
              "13"
            ],
            "explanation": "Subtract 8 from both sides: x = 21 − 8 = 13."
          },
          {
            "prompt": "Solve 5m = 35.",
            "answer": "7",
            "options": [
              "7",
              "30",
              "175",
              "5"
            ],
            "explanation": "Divide both sides by 5: m = 7."
          },
          {
            "prompt": "Solve y/4 = 6.",
            "answer": "24",
            "options": [
              "2",
              "24",
              "1.5",
              "10"
            ],
            "explanation": "Multiply both sides by 4: y = 6 × 4 = 24."
          }
        ]
      },
      {
        "id": "two-step",
        "title": "Two-step equations",
        "idea": "Undo addition or subtraction first, then multiplication or division, to isolate the variable. Do the same operation to both sides and check your solution.",
        "example": "Solve 3x + 4 = 19.",
        "steps": [
          "Subtract 4 from both sides: 3x = 15.",
          "Divide both sides by 3: x = 5.",
          "Check: 3 × 5 + 4 = 19."
        ],
        "questions": [
          {
            "prompt": "Solve 2x − 5 = 13.",
            "answer": "9",
            "options": [
              "−9",
              "16",
              "9",
              "4"
            ],
            "explanation": "Add 5: 2x = 18. Divide by 2: x = 9."
          },
          {
            "prompt": "Solve 4n + 3 = 27.",
            "answer": "6",
            "options": [
              "7.5",
              "24",
              "12",
              "6"
            ],
            "explanation": "Subtract 3: 4n = 24. Divide by 4: n = 6."
          },
          {
            "prompt": "Solve 5x = 2x + 18.",
            "answer": "6",
            "options": [
              "6",
              "18",
              "9",
              "3"
            ],
            "explanation": "Subtract 2x from both sides: 3x = 18. Divide by 3."
          }
        ]
      }
    ],
    "check": {
      "prompt": "Solve 2x + 7 = 17.",
      "answer": "5",
      "options": [
        "10",
        "8.5",
        "5",
        "12"
      ],
      "explanation": "Subtract 7 and divide by 2: 2x = 10, so x = 5."
    }
  },
  {
    "id": "word-problems",
    "title": "Word problems",
    "description": "Turning a question into a plan, and checking the answer makes sense.",
    "href": "year7_integers_problem-solving-and-digital-checks.html",
    "lessons": [
      {
        "id": "choose-operation",
        "title": "Choosing an operation",
        "idea": "Underline what the question asks. Identify the known quantities and their units. Decide how the quantities are related; do not choose an operation only because of a keyword.",
        "example": "A bus holds 48 passengers. There are 36 on board. How many more can get on?",
        "steps": [
          "We need the number of empty places, not the number on board.",
          "The total is 48, and 36 places are occupied.",
          "48 − 36 = 12 empty places."
        ],
        "questions": [
          {
            "prompt": "A runner covers 3 km on each of 5 days. What distance altogether?",
            "answer": "15 km",
            "options": [
              "2 km",
              "1.67 km",
              "15 km",
              "8 km"
            ],
            "explanation": "Five equal distances of 3 km: 5 × 3 = 15 km."
          },
          {
            "prompt": "A group saved $96. They split it equally among 4 people. How much each?",
            "answer": "$24",
            "options": [
              "$92",
              "$384",
              "$20",
              "$24"
            ],
            "explanation": "Sharing equally: 96 ÷ 4 = 24."
          },
          {
            "prompt": "A library had 150 books on a shelf. It lends out 28. How many are left?",
            "answer": "122",
            "options": [
              "122",
              "178",
              "128",
              "28"
            ],
            "explanation": "Subtract the number removed: 150 − 28 = 122."
          }
        ]
      },
      {
        "id": "multi-step",
        "title": "Planning multi-step problems",
        "idea": "Decide what needs to be found first. Write a separate calculation for each step, label the answer with units and ask whether it is reasonable.",
        "example": "Three cinema tickets cost $12 each. A $50 note is used. How much change?",
        "steps": [
          "Find the total cost: 3 × $12 = $36.",
          "Find the change: $50 − $36 = $14.",
          "Check: $36 + $14 = $50."
        ],
        "questions": [
          {
            "prompt": "Four trays hold 18 cups each. 9 cups break. How many unbroken cups are there?",
            "answer": "63",
            "options": [
              "45",
              "63",
              "72",
              "81"
            ],
            "explanation": "Total 4 × 18 = 72. Then subtract 9: 63."
          },
          {
            "prompt": "A student buys two $7 notebooks and a $3 pen. How much change from $25?",
            "answer": "$8",
            "options": [
              "$15",
              "$17",
              "$8",
              "$11"
            ],
            "explanation": "Total cost is 2 × $7 + $3 = $17. $25 − $17 = $8."
          },
          {
            "prompt": "A 75 cm ribbon is cut into three equal pieces. Each piece loses 2 cm in trimming. What is the final length of each piece?",
            "answer": "23 cm",
            "options": [
              "25 cm",
              "24 cm",
              "69 cm",
              "23 cm"
            ],
            "explanation": "75 ÷ 3 = 25 cm per piece. Trim 2 cm from each: 23 cm."
          }
        ]
      }
    ],
    "check": {
      "prompt": "A coach buys 3 balls at $8 each and pays $30. How much change?",
      "answer": "$6",
      "options": [
        "$5",
        "$6",
        "$22",
        "$24"
      ],
      "explanation": "3 × $8 = $24. $30 − $24 = $6."
    }
  }
];
